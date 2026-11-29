import { useState } from 'react';

type ConfigValue =
    | string
    | number
    | boolean
    | null
    | ConfigValue[]
    | { [key: string]: ConfigValue };

type ConfigObject = { [key: string]: ConfigValue };

function isConfigObject(value: ConfigValue): value is ConfigObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formatLabel(value: string): string {
    return value
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function blankLike(value: ConfigValue): ConfigValue {
    if (Array.isArray(value)) return [];
    if (isConfigObject(value)) {
        return Object.fromEntries(
            Object.entries(value).map(([key, child]) => [
                key,
                blankLike(child),
            ]),
        );
    }
    if (typeof value === 'boolean') return false;
    if (typeof value === 'number') return 0;
    return '';
}

function newArrayItem(key: string, items: ConfigValue[]): ConfigValue {
    if (items.length > 0) return blankLike(items[0]);

    switch (key) {
        case 'facts':
        case 'stats':
            return { label: '', value: '' };
        case 'tech':
            return { label: '', icon: '', color: '' };
        case 'social_links':
            return { label: '', url: '' };
        default:
            return '';
    }
}

function ConfigValueField({
    name,
    value,
    onChange,
    onRemove,
}: {
    name: string;
    value: ConfigValue;
    onChange: (value: ConfigValue) => void;
    onRemove?: () => void;
}) {
    const [newProperty, setNewProperty] = useState('');

    if (Array.isArray(value)) {
        return (
            <section className="space-y-3 rounded-lg border border-line p-4">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-medium text-ink">
                        {formatLabel(name)}
                    </h3>
                    <div className="flex items-center gap-3">
                        {onRemove && (
                            <button
                                type="button"
                                onClick={onRemove}
                                className="text-xs text-red-600 hover:underline"
                            >
                                Remove setting
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() =>
                                onChange([...value, newArrayItem(name, value)])
                            }
                            className="text-xs font-medium text-accent hover:underline"
                        >
                            Add item
                        </button>
                    </div>
                </div>
                {value.length === 0 && (
                    <p className="text-xs text-muted">No items yet.</p>
                )}
                {value.map((item, index) => (
                    <ConfigValueField
                        key={`${name}-${index}`}
                        name={`${formatLabel(name)} item ${index + 1}`}
                        value={item}
                        onChange={(nextItem) =>
                            onChange(
                                value.map((current, itemIndex) =>
                                    itemIndex === index ? nextItem : current,
                                ),
                            )
                        }
                        onRemove={() =>
                            onChange(
                                value.filter(
                                    (_, itemIndex) => itemIndex !== index,
                                ),
                            )
                        }
                    />
                ))}
            </section>
        );
    }

    if (isConfigObject(value)) {
        return (
            <section className="space-y-3 rounded-lg border border-line p-4">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-medium text-ink">
                        {formatLabel(name)}
                    </h3>
                    {onRemove && (
                        <button
                            type="button"
                            onClick={onRemove}
                            className="text-xs text-red-600 hover:underline"
                        >
                            Remove setting
                        </button>
                    )}
                </div>
                {Object.entries(value).map(([key, child]) => (
                    <ConfigValueField
                        key={key}
                        name={key}
                        value={child}
                        onChange={(nextChild) =>
                            onChange({ ...value, [key]: nextChild })
                        }
                        onRemove={() => {
                            const nextValue = { ...value };
                            delete nextValue[key];
                            onChange(nextValue);
                        }}
                    />
                ))}
                <div className="flex gap-2">
                    <input
                        aria-label={`New ${formatLabel(name)} setting`}
                        value={newProperty}
                        onChange={(event) => setNewProperty(event.target.value)}
                        placeholder="New setting name"
                        className="min-w-0 flex-1 rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                    />
                    <button
                        type="button"
                        disabled={
                            !newProperty.trim() || newProperty.trim() in value
                        }
                        onClick={() => {
                            const key = newProperty.trim();
                            if (!key || key in value) return;
                            onChange({ ...value, [key]: '' });
                            setNewProperty('');
                        }}
                        className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:bg-elevated disabled:opacity-50"
                    >
                        Add setting
                    </button>
                </div>
            </section>
        );
    }

    if (typeof value === 'boolean') {
        return (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-line px-4 py-3">
                <label className="flex items-center gap-3 text-sm font-medium text-ink">
                    <input
                        type="checkbox"
                        checked={value}
                        onChange={(event) => onChange(event.target.checked)}
                    />
                    {formatLabel(name)}
                </label>
                {onRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="text-xs text-red-600 hover:underline"
                    >
                        Remove
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="grid gap-2 sm:grid-cols-[minmax(8rem,0.35fr)_1fr_auto] sm:items-center">
            <label className="text-sm font-medium text-ink">
                {formatLabel(name)}
            </label>
            {typeof value === 'number' ? (
                <input
                    type="number"
                    value={value}
                    onChange={(event) => onChange(Number(event.target.value))}
                    className="w-full rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
            ) : typeof value === 'string' &&
              (value.length > 100 || value.includes('\n')) ? (
                <textarea
                    rows={4}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="w-full rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
            ) : (
                <input
                    type="text"
                    value={value ?? ''}
                    onChange={(event) => onChange(event.target.value)}
                    className="w-full rounded-lg border border-line bg-transparent px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
            )}
            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    className="text-left text-xs text-red-600 hover:underline"
                >
                    Remove
                </button>
            )}
        </div>
    );
}

export default function SectionConfigEditor({
    value,
    onChange,
}: {
    value: ConfigObject;
    onChange: (value: ConfigObject) => void;
}) {
    return (
        <div className="space-y-4 rounded-lg border border-line p-4">
            <p className="text-sm text-muted">
                Edit section settings using the fields below. Lists support
                adding and removing items.
            </p>
            <ConfigValueField
                name="Section settings"
                value={value}
                onChange={(nextValue) => {
                    if (isConfigObject(nextValue)) onChange(nextValue);
                }}
            />
        </div>
    );
}
