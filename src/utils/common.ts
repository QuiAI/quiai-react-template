import { $t } from '@/locales'

/**
 * Transform record to option
 *
 * @example
 *   ```ts
 *   const record = {
 *     key1: 'label1',
 *     key2: 'label2'
 *   };
 *   const options = transformRecordToOption(record);
 *   // [
 *   //   { value: 'key1', label: 'label1' },
 *   //   { value: 'key2', label: 'label2' }
 *   // ]
 *   ```;
 *
 * @param record
 */
export function transformRecordToOption<T extends Record<string, string>>(
  record: T,
): CommonType.Option<keyof T, T[keyof T]>[] {
  const options: CommonType.Option<keyof T, T[keyof T]>[] = []
  for (const key in record) {
    if (Object.hasOwn(record, key)) {
      const label: T[keyof T] = record[key]
      options.push({ value: key, label })
    }
  }
  return options
}

/**
 * Translate options
 *
 * @param options
 */
export function translateOptions(
  options: CommonType.Option<string, App.I18n.I18nKey>[],
  locale?: I18nType.LangType,
) {
  return options.map((option) => ({
    ...option,
    label: $t(option.label, locale),
  }))
}

/**
 * Toggle html class
 *
 * @param className
 */
export function toggleHtmlClass(className: string) {
  function add() {
    document.documentElement.classList.add(className)
  }

  function remove() {
    document.documentElement.classList.remove(className)
  }

  return {
    add,
    remove,
  }
}
