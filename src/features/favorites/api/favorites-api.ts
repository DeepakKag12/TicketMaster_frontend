import { apiRequest } from '@/lib/api-client';
import type { components } from '@/lib/api-types.generated';

export type FavoriteTargetType = components['schemas']['FavoriteTargetType'];
export type FavoriteEntryDto = components['schemas']['FavoriteEntryDto'];
export type FavoritesResponse = components['schemas']['FavoritesResponse'];
export type FavoriteMutationResponse = components['schemas']['FavoriteMutationResponse'];

export const favoritesApi = {
  list: (type?: FavoriteTargetType) =>
    apiRequest<FavoritesResponse>(type ? `/favorites?type=${type}` : '/favorites'),
  add: (targetType: FavoriteTargetType, targetId: string) =>
    apiRequest<FavoriteMutationResponse>(`/favorites/${targetType}/${targetId}`, {
      method: 'PUT',
    }),
  remove: (targetType: FavoriteTargetType, targetId: string) =>
    apiRequest<FavoriteMutationResponse>(`/favorites/${targetType}/${targetId}`, {
      method: 'DELETE',
    }),
};
