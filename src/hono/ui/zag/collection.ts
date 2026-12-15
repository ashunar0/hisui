import {
  ListCollection,
  type CollectionItem,
  type CollectionOptions,
} from "@zag-js/collection";

/** Listbox、Select、Combobox に渡す項目の一覧 */
export const createListCollection = <T extends CollectionItem>(
  options: CollectionOptions<T>,
) => new ListCollection(options);

export type { CollectionItem, CollectionOptions, ListCollection };
