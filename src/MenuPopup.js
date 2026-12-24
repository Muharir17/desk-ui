import { createElement } from 'react';
import { MenuList } from './Menu.jsx';
import GridHeaderMenu from './GridHeaderMenu.jsx';

export default function MenuPopup({ items, ...props }) {
  if (items?.gridHeader) return createElement(GridHeaderMenu, { ...props, ...items.gridHeader });
  return createElement(MenuList, { ...props, items });
}
