import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedProduct {
  ean: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  savedAt: number;
}

interface CollectionState {
  favorites: Record<string, SavedProduct>;
  addFavorite: (product: SavedProduct) => void;
  removeFavorite: (ean: string) => void;
  isFavorite: (ean: string) => boolean;
}

export const useCollectionStore = create<CollectionState>()(
  persist(
    (set, get) => ({
      favorites: {},
      addFavorite: (product) => set((state) => ({
        favorites: {
          ...state.favorites,
          [product.ean]: product,
        }
      })),
      removeFavorite: (ean) => set((state) => {
        const newFavs = { ...state.favorites };
        delete newFavs[ean];
        return { favorites: newFavs };
      }),
      isFavorite: (ean) => !!get().favorites[ean],
    }),
    {
      name: 'lessence-collection', // clave en localstorage
    }
  )
);
