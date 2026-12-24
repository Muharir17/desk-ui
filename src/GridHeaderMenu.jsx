import React from 'react';
import { MenuList } from './Menu.jsx';
import { useLocale } from './locale.js';

export default function GridHeaderMenu({
  column, columns, query, hidden, treeColumn, filtered, setHidden, setClosed, autoFit, reorder, ...popup
}) {
  const { t } = useLocale();
  const { sort, setSort, group, setGroup, setFilters } = query;
  const disabled = column.sortable === false;
  const items = [
    { id: 'asc', text: t('gridSortAsc'), icon: 'chevron-up', disabled },
    { id: 'desc', text: t('gridSortDesc'), icon: 'chevron-down', disabled },
    { id: 'nosort', text: t('gridClearSort'), disabled: !sort },
    '-',
    ...(treeColumn ? [] : [
      group === column.id
        ? { id: 'ungroup', text: t('gridUngroup'), icon: 'layers' }
        : { id: 'group', text: t('gridGroupBy', { column: column.header }), icon: 'layers' },
    ]),
    ...(reorder ? [
      { id: 'mvl', text: t('gridMoveLeft'), icon: 'chevron-left', disabled: !reorder.left },
      { id: 'mvr', text: t('gridMoveRight'), icon: 'chevron-right', disabled: !reorder.right },
    ] : []),
    { id: 'clearf', text: t('gridClearFilters'), icon: 'filter', disabled: !filtered },
    { id: 'fit', text: t('gridAutoFit'), icon: 'maximize' },
    '-',
    { text: t('gridColumns'), icon: 'grid', items: columns.map((c) => ({ id: 'col:' + c.id, text: c.header, checked: !hidden.has(c.id) })) },
  ];

  function select(id) {
    if (id === 'asc' || id === 'desc') setSort({ id: column.id, dir: id });
    else if (id === 'nosort') setSort(null);
    else if (id === 'mvl' || id === 'mvr') reorder.move(id === 'mvl' ? -1 : 1);
    else if (id === 'group') {
      setGroup(column.id);
      setClosed(new Set());
    } else if (id === 'ungroup') setGroup(null);
    else if (id === 'clearf') setFilters({});
    else if (id === 'fit') autoFit(column);
    else if (id.startsWith('col:')) {
      const columnId = id.slice(4);
      setHidden((previous) => {
        const next = new Set(previous);
        if (next.has(columnId)) next.delete(columnId);
        else if (columns.length - next.size > 1) next.add(columnId);
        return next;
      });
    }
  }

  return <MenuList {...popup} items={items} onSelect={select} />;
}
