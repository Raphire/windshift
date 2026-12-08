import { GENERIC_SUBTASK_HIERARCHY_LEVEL } from '../../utils/hierarchy.js';

const DEFAULT_EPIC_HIERARCHY_LEVEL = 1;

/**
 * @param {Array<{ builtin_key?: string, hierarchy_level?: number }>} itemTypes
 * @returns {number}
 */
export function resolveEpicLevel(itemTypes = []) {
  const epicType = itemTypes.find((type) => type.builtin_key === 'epic');
  const level = Number(epicType?.hierarchy_level);
  return Number.isFinite(level) && level >= 0 ? level : DEFAULT_EPIC_HIERARCHY_LEVEL;
}

/**
 * @param {{ item_type_id?: number, item_type_builtin_key?: string }} item
 * @param {Map<number, { hierarchy_level?: number }>} typesById
 * @param {number} epicLevel
 * @returns {number|null}
 */
function itemLevel(item, typesById, epicLevel) {
  const type = typesById.get(item.item_type_id);
  if (type) return Number(type.hierarchy_level);
  if (item.item_type_builtin_key === 'epic') return epicLevel;
  return null;
}

/**
 * @param {{ parent_id?: number|null, item_type_id?: number }} item
 * @param {Map<number, { hierarchy_level?: number }>} typesById
 * @param {number} epicLevel
 * @returns {boolean}
 */
export function needsEpicAncestors(item, typesById, epicLevel) {
  if (item.parent_id == null) return false;
  const level = itemLevel(item, typesById, epicLevel);
  return level == null || level === GENERIC_SUBTASK_HIERARCHY_LEVEL || level > epicLevel;
}

/**
 * @param {Array<{ id: number, item_type_id?: number }>} items backlog rows
 * @param {Map<number, Array<{ id: number, item_type_id?: number, item_type_builtin_key?: string }>>} ancestorsByItemId root -> parent chains
 * @param {Map<number, { hierarchy_level?: number }>} typesById
 * @param {number} epicLevel
 * @returns {Map<number, object|null>} epic per backlog item; an epic maps to itself
 */
export function resolveItemEpics(items, ancestorsByItemId, typesById, epicLevel) {
  const loadedById = new Map(items.map((item) => [item.id, item]));
  const epics = new Map();
  for (const item of items) {
    if (itemLevel(item, typesById, epicLevel) === epicLevel) {
      epics.set(item.id, item);
      continue;
    }
    const chain = ancestorsByItemId.get(item.id) ?? [];
    let epic = null;
    for (let index = chain.length - 1; index >= 0; index -= 1) {
      if (itemLevel(chain[index], typesById, epicLevel) === epicLevel) {
        epic = loadedById.get(chain[index].id) ?? chain[index];
        break;
      }
    }
    epics.set(item.id, epic);
  }
  return epics;
}

/**
 * @param {{ frac_index?: string|null }} left
 * @param {{ frac_index?: string|null }} right
 * @returns {number}
 */
function compareRank(left, right) {
  if (!left.frac_index || !right.frac_index) {
    return (left.frac_index ? 0 : 1) - (right.frac_index ? 0 : 1);
  }
  if (left.frac_index === right.frac_index) return 0;
  return left.frac_index < right.frac_index ? -1 : 1;
}

/**
 * @param {Map<number, { id: number, frac_index?: string|null }|null>} epicsByItemId
 * @returns {Array<{ id: number, frac_index?: string|null }>} distinct epics in rank order
 */
export function rankEpics(epicsByItemId) {
  const distinct = new Map();
  for (const epic of epicsByItemId.values()) {
    if (epic && !distinct.has(epic.id)) distinct.set(epic.id, epic);
  }
  return [...distinct.values()].sort(compareRank);
}

/**
 * @param {Array<{ id: number }>} items one section's backlog rows in rank order
 * @param {Map<number, { id: number }|null>} epicsByItemId
 * @param {Map<number, number>} epicOrder epic id -> position from rankEpics
 * @returns {{
 *   groups: Array<{ groupId: number, epic: object, items: Array<object> }>,
 *   ungrouped: Array<object>,
 * }}
 */
export function layoutSectionByEpic(items, epicsByItemId, epicOrder) {
  const groups = new Map();
  const ungrouped = [];
  const groupFor = (epic) => {
    let group = groups.get(epic.id);
    if (!group) {
      group = { groupId: epic.id, epic, items: [] };
      groups.set(epic.id, group);
    }
    return group;
  };
  for (const item of items) {
    const epic = epicsByItemId.get(item.id) ?? null;
    if (!epic) ungrouped.push(item);
    else if (epic.id === item.id) groupFor(epic);
    else groupFor(epic).items.push(item);
  }
  const position = (group) => epicOrder.get(group.groupId) ?? Number.MAX_SAFE_INTEGER;
  return {
    groups: [...groups.values()].sort((left, right) => position(left) - position(right)),
    ungrouped,
  };
}

/**
 * @param {Array<{ id: number }>} rankedEpics epics in rank order
 * @param {number} draggedId
 * @param {number} targetId
 * @param {'top'|'bottom'} edge
 * @returns {{ previous_item_id: number|null, next_item_id: number|null }|null}
 */
export function epicReorderNeighbors(rankedEpics, draggedId, targetId, edge) {
  const others = rankedEpics.filter((epic) => epic.id !== draggedId);
  const targetIndex = others.findIndex((epic) => epic.id === targetId);
  if (targetIndex === -1) return null;
  const previousIndex = edge === 'top' ? targetIndex - 1 : targetIndex;
  return {
    previous_item_id: others[previousIndex]?.id ?? null,
    next_item_id: others[previousIndex + 1]?.id ?? null,
  };
}

/**
 * Drag-state key for an epic header; the same epic heads a group in every
 * section that holds its items.
 *
 * @param {number|string} sectionId
 * @param {number} epicId
 * @returns {string}
 */
export function epicHeaderDragKey(sectionId, epicId) {
  return `epic-header:${sectionId}:${epicId}`;
}

/**
 * @param {number|string} sectionId
 * @param {number|string} groupId
 * @returns {string}
 */
export function epicGroupCollapseKey(sectionId, groupId) {
  return `epic:${sectionId}:${groupId}`;
}
