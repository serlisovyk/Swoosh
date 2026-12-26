'use client'

import { useId } from 'react'
import { Field } from '@ui/components/field'
import { Icon } from '@ui/components/icon'
import { useSelect } from '@ui/hooks'
import { getControlAria, joinClassNames, preventDefault } from '@ui/utils'
import type { SelectProps } from '@ui/types'
import { SelectOption } from './select-option'
import styles from './select.module.css'

export function Select(props: SelectProps) {
  const {
    label,
    options,
    name,
    placeholder,
    error,
    required,
    disabled,
    variant = 'box',
    isLabelInline = false,
    isMultiple,
    className,
  } = props

  const inputId = useId()
  const listId = `${inputId}-list`

  const {
    listRef,
    isOpen,
    activeIndex,
    values,
    chosen,
    choose,
    handleClick,
    handleToggle,
    handleKeyDown,
  } = useSelect(props)

  const isActiveShown = isOpen && activeIndex < options.length
  const chosenNames = chosen.map((option) => option.label).join(', ')
  const addon = chosen.length === 1 ? chosen[0]?.addon : undefined

  return (
    <Field
      inputId={inputId}
      label={label}
      error={error}
      isRequired={required}
      className={joinClassNames(
        styles.select,
        isLabelInline ? styles.inline : undefined,
        styles[variant],
        className,
      )}
    >
      <button
        type="button"
        role="combobox"
        id={inputId}
        popoverTarget={listId}
        aria-controls={listId}
        aria-expanded={isOpen}
        aria-activedescendant={
          isActiveShown ? `${listId}-${activeIndex}` : undefined
        }
        aria-required={required}
        {...getControlAria(inputId, error, {})}
        disabled={disabled}
        className={styles.control}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onKeyUp={(event) => event.key === ' ' && event.preventDefault()}
      >
        {addon}
        <span className={styles.value}>
          {chosenNames || <span className={styles.empty}>{placeholder}</span>}
        </span>
        <Icon name="chevron-down" />
      </button>
      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-multiselectable={isMultiple}
        popover="auto"
        tabIndex={-1}
        className={styles.list}
        onMouseDown={preventDefault}
        onToggle={handleToggle}
      >
        {options.map((option, index) => (
          <SelectOption
            key={option.value}
            id={`${listId}-${index}`}
            option={option}
            isChosen={values.includes(option.value)}
            isActive={isActiveShown && index === activeIndex}
            onClick={() => choose(index)}
          />
        ))}
      </div>
      {name &&
        chosen.map((option) => (
          <input
            key={option.value}
            type="hidden"
            name={name}
            value={option.value}
            disabled={disabled}
          />
        ))}
    </Field>
  )
}
