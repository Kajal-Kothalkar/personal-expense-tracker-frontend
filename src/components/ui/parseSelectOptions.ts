import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { SelectOption } from './CustomSelect';

export function parseSelectOptions(children: ReactNode): SelectOption[] {
  const options: SelectOption[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{
      value?: string | number;
      disabled?: boolean;
      children?: ReactNode;
    }>;
    if (el.type !== 'option') return;

    const label = String(el.props.children ?? '').trim();
    options.push({
      value: String(el.props.value ?? ''),
      label: label || String(el.props.value ?? ''),
      disabled: el.props.disabled,
    });
  });

  return options;
}