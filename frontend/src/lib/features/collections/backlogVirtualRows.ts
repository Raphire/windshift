import { epicGroupCollapseKey, layoutSectionByEpic } from './backlogEpicGroups.js';
import { collectionItemRowKey } from './collectionVirtualRows';

interface BacklogItem {
  id: number;
  workspace_id?: number;
}
interface BacklogSection {
  iteration: { id: number } | null;
  items: BacklogItem[];
}
interface EpicGrouping {
  epicsByItemId: Map<number, BacklogItem | null>;
  epicOrder: Map<number, number>;
  partialSectionIds: Set<number | string>;
}
type EpicGroup = ReturnType<typeof layoutSectionByEpic>['groups'][number];

export function projectBacklogRows(
  sections: BacklogSection[],
  collapsed: Set<number | string>,
  grouping: EpicGrouping | null = null
) {
  return sections.flatMap((section) => {
    const sectionId = section.iteration?.id ?? 'unassigned';
    const header = {
      key: `section:${sectionId}`,
      kind: 'header',
      section,
      sectionId,
      item: null as BacklogItem | null,
      epicId: null as number | null,
      group: null as EpicGroup | null,
      groupCollapseKey: null as string | null,
      partial: false,
    };
    if (collapsed.has(sectionId)) return [header];
    if (!section.items.length)
      return [header, { ...header, key: `empty:${sectionId}`, kind: 'empty' }];

    const itemRow = (item: BacklogItem, epicId: number | null = null) => ({
      ...header,
      key: collectionItemRowKey(item),
      kind: 'item',
      item,
      epicId,
    });
    if (!grouping) return [header, ...section.items.map((item) => itemRow(item))];

    const { groups, ungrouped } = layoutSectionByEpic(
      section.items,
      grouping.epicsByItemId,
      grouping.epicOrder
    );
    const partial = grouping.partialSectionIds.has(sectionId);
    const groupRows = groups.flatMap((group) => {
      const groupCollapseKey = epicGroupCollapseKey(sectionId, group.groupId);
      const groupHeader = {
        ...header,
        key: `group:${sectionId}:${group.groupId}`,
        kind: 'epic',
        group,
        groupCollapseKey,
        partial,
      };
      if (collapsed.has(groupCollapseKey)) return [groupHeader];
      return [groupHeader, ...group.items.map((item) => itemRow(item, group.groupId))];
    });
    const divider =
      groups.length > 0 && ungrouped.length > 0
        ? [{ ...header, key: `divider:${sectionId}`, kind: 'divider' }]
        : [];
    return [header, ...groupRows, ...divider, ...ungrouped.map((item) => itemRow(item))];
  });
}
