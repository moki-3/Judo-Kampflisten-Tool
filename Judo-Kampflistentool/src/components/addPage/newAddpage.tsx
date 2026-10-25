import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import "./addPage.css";
import {
  loadFighters,
  saveFighters,
  type Fighter,
} from "../fighters/fighterStorage";

type FieldName = keyof Fighter;

interface Suggestion {
  value: string;
  label: string;
}

const fields: { name: FieldName; label: string; placeholder: string; type?: string }[] = [
  { name: "firstname", label: "Vorname", placeholder: "Vorname" },
  { name: "lastname", label: "Nachname", placeholder: "Nachname" },
  { name: "verein", label: "Verein", placeholder: "Verein" },
  {
    name: "gewichtsklasse",
    label: "Gewichtsklasse",
    placeholder: "Gewichtsklasse",
    type: "number",
  },
  {
    name: "altersklasse",
    label: "Altersklasse",
    placeholder: "Altersklasse",
    type: "number",
  },
];

const emptyEntry: Fighter = {
  firstname: "",
  lastname: "",
  verein: "",
  gewichtsklasse: "",
  altersklasse: "",
};

export default function NewAddPage() {
  const [entries, setEntries] = useState<Fighter[]>(loadFighters);
  const [entry, setEntry] = useState<Fighter>(emptyEntry);
  const [focusedField, setFocusedField] = useState<FieldName | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [editingEntry, setEditingEntry] = useState<Fighter | null>(null);

  useEffect(() => saveFighters(entries), [entries]);

  const isEntryComplete =
    fields.every(({ name }) => entry[name].trim() !== "") &&
    Number.isFinite(Number(entry.gewichtsklasse)) &&
    Number(entry.gewichtsklasse) !== 0 &&
    Number.isFinite(Number(entry.altersklasse)) &&
    Number(entry.altersklasse) !== 0;

  const suggestionsByField = useMemo(() => {
    const suggestions: Record<FieldName, Suggestion[]> = {
      firstname: [],
      lastname: [],
      verein: [],
      gewichtsklasse: [],
      altersklasse: [],
    };

    for (const field of fields) {
      const uniqueSuggestions = new Map<string, Suggestion>();
      for (const fighter of entries) {
        const value = fighter[field.name];
        if (!uniqueSuggestions.has(value)) {
          const label =
            field.name === "gewichtsklasse"
              ? `${value}Kg`
              : field.name === "altersklasse"
                ? `U${value}`
                : value;
          uniqueSuggestions.set(value, { value, label });
        }
      }

      const query = entry[field.name].toLocaleLowerCase();
      suggestions[field.name] = [...uniqueSuggestions.values()].filter(
        (suggestion) =>
          suggestion.label.toLocaleLowerCase().includes(query),
      );
    }

    return suggestions;
  }, [entries, entry]);

  const updateField = (name: FieldName, value: string) => {
    setEntry((current) => ({ ...current, [name]: value }));
    setActiveSuggestion(0);
  };

  const selectSuggestion = (name: FieldName, suggestion: Suggestion) => {
    updateField(name, suggestion.value);
    setFocusedField(null);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    name: FieldName,
  ) => {
    const suggestions = suggestionsByField[name];
    if (focusedField !== name || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveSuggestion(
        (current) => (current - 1 + suggestions.length) % suggestions.length,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectSuggestion(
        name,
        suggestions[Math.min(activeSuggestion, suggestions.length - 1)],
      );
    }
  };

  const addEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isEntryComplete) return;

    const newEntry: Fighter = {
      firstname: entry.firstname.trim(),
      lastname: entry.lastname.trim(),
      verein: entry.verein.trim(),
      gewichtsklasse: String(Number(entry.gewichtsklasse)),
      altersklasse: String(Number(entry.altersklasse)),
    };

    setEntries((current) =>
      current.some(
        (fighter) =>
          fighter.firstname === newEntry.firstname &&
          fighter.lastname === newEntry.lastname &&
          fighter.verein === newEntry.verein &&
          fighter.gewichtsklasse === newEntry.gewichtsklasse &&
          fighter.altersklasse === newEntry.altersklasse,
      )
        ? current
        : [...current, newEntry],
    );
    if (editingEntry) {
      setEditingEntry(null);
    }
    setEntry(emptyEntry);
    setFocusedField(null);
  };

  const editEntry = (fighter: Fighter) => {
    setEntries((current) => current.filter((item) => item !== fighter));
    setEntry(fighter);
    setEditingEntry(fighter);
  };

  const removeEntry = (fighter: Fighter) => {
    setEntries((current) => current.filter((item) => item !== fighter));
    if (editingEntry === fighter) {
      setEditingEntry(null);
      setEntry(emptyEntry);
    }
  };

  return (
    <>
      <form onSubmit={addEntry}>
        <h3>Neue/n Kämpfer/in hinzufügen</h3>
        <div className="center">
          <div className="around-inputs">
            {fields.map(({ name, label, placeholder, type }) => {
              const suggestions = suggestionsByField[name];
              const showSuggestions =
                focusedField === name && suggestions.length > 0;

              return (
                <div className="input-with-suggestion" key={name}>
                  <label className="input-with-label">
                    {label}
                    <input
                      aria-autocomplete="list"
                      aria-expanded={showSuggestions}
                      aria-label={label}
                      autoComplete="off"
                      placeholder={placeholder}
                      type={type ?? "text"}
                      value={entry[name]}
                      onChange={(event) => updateField(name, event.target.value)}
                      onFocus={() => {
                        setFocusedField(name);
                        setActiveSuggestion(0);
                      }}
                      onBlur={() => setFocusedField(null)}
                      onKeyDown={(event) => handleKeyDown(event, name)}
                    />
                  </label>
                  {showSuggestions && (
                    <div className="around-suggestion">
                      <div className="suggestions-box" role="listbox">
                        {suggestions.map((suggestion, index) => (
                          <div
                            aria-selected={index === activeSuggestion}
                            className={
                              index === activeSuggestion
                                ? "suggestion-option suggestion-option-active"
                                : "suggestion-option"
                            }
                            key={suggestion.value}
                            role="option"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => selectSuggestion(name, suggestion)}
                          >
                            {suggestion.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="center">
          <button
            className="submit-button"
            type="submit"
            disabled={!isEntryComplete}
          >
            {editingEntry ? "Speichern" : "Hinzufügen"}
          </button>
        </div>
      </form>

      <div className="around-fighter-list">
        {entries.map((fighter) => (
          <div
            key={`${fighter.firstname}-${fighter.lastname}-${fighter.verein}-${fighter.altersklasse}-${fighter.gewichtsklasse}`}
            className="fighter-list-entry"
          >
            <h3>
              {fighter.firstname} {fighter.lastname}
            </h3>
            <div className="fighter-data">
              <p>Verein: {fighter.verein}</p>
              <p>Altersklasse: U{fighter.altersklasse}</p>
              <p>Gewichtsklasse: -{fighter.gewichtsklasse}Kg</p>
            </div>
            <div className="fighter-entry-buttons">
              <button
                className="edit-button"
                type="button"
                onClick={() => editEntry(fighter)}
              >
                Bearbeiten
              </button>
              <button
                className="delete-button"
                type="button"
                onClick={() => removeEntry(fighter)}
              >
                Löschen
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}