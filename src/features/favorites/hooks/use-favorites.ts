import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';
import {
  favoritesApi,
  type FavoriteEntryDto,
  type FavoriteTargetType,
  type FavoritesResponse,
} from '../api/favorites-api';

export function useFavorites(type?: FavoriteTargetType) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['favorites', type ?? 'ALL'],
    queryFn: () => favoritesApi.list(type),
    enabled: Boolean(accessToken),
  });
}

export function useFavoriteIds() {
  const query = useFavorites();
  const idSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of query.data?.items ?? []) {
      set.add(`${item.targetType}:${item.targetId}`);
    }
    return set;
  }, [query.data]);

  const isFavorited = (type: FavoriteTargetType, id: string) => idSet.has(`${type}:${id}`);
  return { isFavorited, isLoading: query.isLoading, items: query.data?.items ?? [] };
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const pushToast = useToastStore((s) => s.push);

  const mutation = useMutation({
    mutationFn: async ({
      targetType,
      targetId,
      currentlyFavorited,
    }: {
      targetType: FavoriteTargetType;
      targetId: string;
      title: string;
      slug: string;
      subtitle?: string | null;
      imageUrl?: string | null;
      currentlyFavorited: boolean;
    }) => {
      if (currentlyFavorited) {
        return favoritesApi.remove(targetType, targetId);
      }
      return favoritesApi.add(targetType, targetId);
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['favorites'] });
      const prevAll = queryClient.getQueryData<FavoritesResponse>(['favorites', 'ALL']);

      queryClient.setQueryData<FavoritesResponse>(['favorites', 'ALL'], (old) => {
        const items = old?.items ?? [];
        if (variables.currentlyFavorited) {
          return {
            items: items.filter(
              (item) =>
                !(item.targetType === variables.targetType && item.targetId === variables.targetId),
            ),
          };
        }
        const newItem: FavoriteEntryDto = {
          targetType: variables.targetType,
          targetId: variables.targetId,
          slug: variables.slug,
          title: variables.title,
          subtitle: variables.subtitle ?? null,
          imageUrl: variables.imageUrl ?? null,
          createdAt: new Date().toISOString(),
        };
        return { items: [newItem, ...items] };
      });

      return { prevAll };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prevAll) {
        queryClient.setQueryData(['favorites', 'ALL'], ctx.prevAll);
      }
      pushToast({ variant: 'error', title: 'Could not update favorites. Please try again.' });
    },
    onSettled: (_data, _err, vars) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      if (vars.targetType === 'ATTRACTION') {
        queryClient.invalidateQueries({ queryKey: ['attraction-detail', vars.slug] });
      }
      if (vars.targetType === 'VENUE') {
        queryClient.invalidateQueries({ queryKey: ['venue-detail', vars.slug] });
      }
    },
  });

  const toggle = (params: {
    targetType: FavoriteTargetType;
    targetId: string;
    title: string;
    slug: string;
    subtitle?: string | null;
    imageUrl?: string | null;
    currentlyFavorited: boolean;
  }) => {
    if (!accessToken) {
      openAuthModal('login', 'Sign in to save favorites & follow artists');
      return;
    }
    mutation.mutate(params);
  };

  return { toggle, isPending: mutation.isPending };
}
