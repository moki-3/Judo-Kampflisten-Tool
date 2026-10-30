import {
  useEffect,
  useMemo,
  useRef,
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

const fields: { name: FieldName; placeholder: string; type?: string }[] = [
  { name: "firstname", placeholder: "Vorname" },
  { name: "lastname", placeholder: "Nachname" },
  { name: "verein", placeholder: "Verein" },
  {
    name: "gewichtsklasse",
    placeholder: "Gewichtsklasse",
    type: "number",
  },
  {
    name: "altersklasse",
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

export default function AddPage() {
  const [entries, setEntries] = useState<Fighter[]>(loadFighters);
  const [entry, setEntry] = useState<Fighter>(emptyEntry);
  const [focusedField, setFocusedField] = useState<FieldName | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [editingEntry, setEditingEntry] = useState<Fighter | null>(null);
  const firstNameInputRef = useRef<HTMLInputElement>(null);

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
        (suggestion) => suggestion.label.toLocaleLowerCase().includes(query),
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
    firstNameInputRef.current?.focus();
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
        <h3>Neue*n Kämpfer*in hinzufügen</h3>
        <div className="center">
          <div className="around-inputs">
            {fields.map(({ name, placeholder, type }) => {
              const suggestions = suggestionsByField[name];
              const showSuggestions =
                focusedField === name && suggestions.length > 0;

              return (
                <div className="input-with-suggestion" key={name}>
                  <input
                    ref={name === "firstname" ? firstNameInputRef : undefined}
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    aria-label={placeholder}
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
            <div className="fighter-info">
              <h3>
                {fighter.firstname} {fighter.lastname}
              </h3>
              <div className="fighter-data">
                <p>{fighter.verein} • U{fighter.altersklasse} • -{fighter.gewichtsklasse}Kg</p>
              </div>
            </div>
            <div className="fighter-entry-buttons">
              <button
                className="edit-button"
                type="button"
                aria-label={`${fighter.firstname} ${fighter.lastname} bearbeiten`}
                onClick={() => editEntry(fighter)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  className="bi bi-pencil-square"
                  viewBox="0 0 16 16"
                >
                  <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                  <path
                    fill-rule="evenodd"
                    d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"
                  />
                </svg>
              </button>
              <button
                className="delete-button"
                type="button"
                aria-label={`${fighter.firstname} ${fighter.lastname} löschen`}
                onClick={() => removeEntry(fighter)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  className="bi bi-trash3"
                  viewBox="0 0 16 16"
                >
                  <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
