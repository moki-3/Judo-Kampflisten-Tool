import { useEffect, useMemo, useState } from "react";
import "./createFights.css";
import {
  FIGHTERS_UPDATED_EVENT,
  loadFighters,
  loadFights,
  saveFights,
  type Fighter,
  type Fight,
} from "../fighters/fighterStorage";

function fighterKey(fighter: Fighter): string {
  return JSON.stringify([
    fighter.firstname,
    fighter.lastname,
    fighter.verein,
    fighter.altersklasse,
    fighter.gewichtsklasse,
  ]);
}

function fighterName(fighter: Fighter): string {
  return `${fighter.firstname} ${fighter.lastname}`;
}

function fighterDetails(fighter: Fighter): string {
  return `${fighter.verein} · U${fighter.altersklasse} · -${fighter.gewichtsklasse}Kg`;
}

function csvField(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export default function CreateFights() {
  const [fighters, setFighters] = useState<Fighter[]>(loadFighters);
  const [fights, setFights] = useState<Fight[]>(loadFights);
  const [leftSelection, setLeftSelection] = useState<Fighter | null>(null);
  const [rightSelection, setRightSelection] = useState<Fighter | null>(null);
  const [leftSearch, setLeftSearch] = useState("");
  const [rightSearch, setRightSearch] = useState("");

  const leftFighters = useMemo(
    () =>
      fighters.filter((fighter) =>
        fighterName(fighter)
          .toLocaleLowerCase()
          .includes(leftSearch.trim().toLocaleLowerCase()),
      ),
    [fighters, leftSearch],
  );
  const rightFighters = useMemo(
    () =>
      fighters.filter((fighter) =>
        fighterName(fighter)
          .toLocaleLowerCase()
          .includes(rightSearch.trim().toLocaleLowerCase()),
      ),
    [fighters, rightSearch],
  );

  useEffect(() => {
    const refreshFighters = () => setFighters(loadFighters());
    window.addEventListener(FIGHTERS_UPDATED_EVENT, refreshFighters);
    window.addEventListener("storage", refreshFighters);
    return () => {
      window.removeEventListener(FIGHTERS_UPDATED_EVENT, refreshFighters);
      window.removeEventListener("storage", refreshFighters);
    };
  }, []);

  useEffect(() => saveFights(fights), [fights]);

  const canSaveFight =
    leftSelection !== null &&
    rightSelection !== null &&
    fighterKey(leftSelection) !== fighterKey(rightSelection);

  const saveFight = () => {
    if (!leftSelection || !rightSelection || !canSaveFight) return;
    setFights((current) => [
      ...current,
      {
        left: leftSelection,
        right: rightSelection,
        altersklasse: leftSelection.altersklasse,
        gewichtsklasse: leftSelection.gewichtsklasse,
      },
    ]);
    setLeftSelection(null);
    setRightSelection(null);
  };

  const updateFightClass = (
    index: number,
    field: "altersklasse" | "gewichtsklasse",
    value: string,
  ) => {
    setFights((current) =>
      current.map((fight, fightIndex) =>
        fightIndex === index ? { ...fight, [field]: value } : fight,
      ),
    );
  };

  const exportFights = () => {
    const rows = fights.map((fight) => [
        fighterName(fight.left),
        fight.left.verein,
        fighterName(fight.right),
        fight.right.verein,
        `U${fight.altersklasse ?? fight.left.altersklasse}`,
        `${fight.gewichtsklasse ?? fight.left.gewichtsklasse}Kg`,
      ]);
    const csv = rows.map((row) => row.map(csvField).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kaempfe.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const renderFighterList = (
    list: Fighter[],
    selection: Fighter | null,
    otherSelection: Fighter | null,
    onSelect: (fighter: Fighter) => void,
  ) => (
    <div className="fighter-picker-list">
      {list.map((fighter) => {
        const selected = selection !== null && fighterKey(fighter) === fighterKey(selection);
        const isOtherSelected =
          otherSelection !== null &&
          fighterKey(fighter) === fighterKey(otherSelection);
        return (
          <button
            aria-pressed={selected}
            className={`fighter-picker-option${selected ? " fighter-picker-option-selected" : ""}`}
            key={fighterKey(fighter)}
            type="button"
            onClick={() => onSelect(fighter)}
          >
            <strong>{fighterName(fighter)}</strong>
            <span>{fighterDetails(fighter)}</span>
            {isOtherSelected && (
              <span className="fighter-picker-note">Bereits gegenüber ausgewählt</span>
            )}
          </button>
        );
      })}
      {list.length === 0 && (
        <p className="fighter-picker-empty">Keine passenden Kämpfer gefunden.</p>
      )}
    </div>
  );

  return (
    <section className="create-fights">
      <h2>Kämpfe zusammenstellen</h2>
      {fighters.length === 0 ? (
        <p className="fighter-picker-empty">
          Es sind noch keine Kämpfer gespeichert. Füge zuerst Kämpfer auf der
          Erfassungsseite hinzu.
        </p>
      ) : (
        <>
          <div className="fight-picker-layout">
            <section className="fight-picker-column">
              <h3>1. Kämpfer</h3>
              <input
                aria-label="Linken Kämpfer suchen"
                className="fighter-picker-search"
                placeholder="Nach Namen suchen..."
                type="search"
                value={leftSearch}
                onChange={(event) => setLeftSearch(event.target.value)}
              />
              {renderFighterList(
                leftFighters,
                leftSelection,
                rightSelection,
                setLeftSelection,
              )}
              {leftSelection && (
                <p className="fighter-picker-selected">
                  Ausgewählt: <strong>{fighterName(leftSelection)}</strong>
                </p>
              )}
            </section>

            <section className="fight-picker-column">
              <h3>3. Kämpfer</h3>
              <input
                aria-label="Rechten Kämpfer suchen"
                className="fighter-picker-search"
                placeholder="Nach Namen suchen..."
                type="search"
                value={rightSearch}
                onChange={(event) => setRightSearch(event.target.value)}
              />
              {renderFighterList(
                rightFighters,
                rightSelection,
                leftSelection,
                setRightSelection,
              )}
              {rightSelection && (
                <p className="fighter-picker-selected">
                  Ausgewählt: <strong>{fighterName(rightSelection)}</strong>
                </p>
              )}
            </section>
          </div>
          {leftSelection &&
            rightSelection &&
            fighterKey(leftSelection) === fighterKey(rightSelection) && (
              <p className="fighter-picker-warning">
                Bitte wähle zwei unterschiedliche Kämpfer aus.
              </p>
            )}
          <button
            className="submit-button fight-save-button"
            disabled={!canSaveFight}
            type="button"
            onClick={saveFight}
          >
            Kämpferpaar speichern
          </button>
        </>
      )}

      {fights.length > 0 && (
        <section className="saved-fights">
          <h3>Gespeicherte Kämpferpaare</h3>
          {fights.map((fight, index) => (
            <div
              className="saved-fight"
              key={`${fighterKey(fight.left)}-${fighterKey(fight.right)}-${index}`}
            >
              <span>{fighterName(fight.left)}</span>
              <strong>gegen</strong>
              <span>{fighterName(fight.right)}</span>
              <div className="saved-fight-classes">
                <label>
                  Altersklasse:
                  {fight.left.altersklasse === fight.right.altersklasse ? (
                    <strong>U{fight.left.altersklasse}</strong>
                  ) : (
                    <select
                      aria-label={`Altersklasse für ${fighterName(fight.left)} gegen ${fighterName(fight.right)}`}
                      value={fight.altersklasse ?? fight.left.altersklasse}
                      onChange={(event) =>
                        updateFightClass(index, "altersklasse", event.target.value)
                      }
                    >
                      {[fight.left.altersklasse, fight.right.altersklasse].map(
                        (altersklasse) => (
                          <option key={altersklasse} value={altersklasse}>
                            U{altersklasse}
                          </option>
                        ),
                      )}
                    </select>
                  )}
                </label>
                <label>
                  Gewichtsklasse:
                  {fight.left.gewichtsklasse === fight.right.gewichtsklasse ? (
                    <strong>-{fight.left.gewichtsklasse}Kg</strong>
                  ) : (
                    <select
                      aria-label={`Gewichtsklasse für ${fighterName(fight.left)} gegen ${fighterName(fight.right)}`}
                      value={fight.gewichtsklasse ?? fight.left.gewichtsklasse}
                      onChange={(event) =>
                        updateFightClass(
                          index,
                          "gewichtsklasse",
                          event.target.value,
                        )
                      }
                    >
                      {[fight.left.gewichtsklasse, fight.right.gewichtsklasse].map(
                        (gewichtsklasse) => (
                          <option key={gewichtsklasse} value={gewichtsklasse}>
                            -{gewichtsklasse}Kg
                          </option>
                        ),
                      )}
                    </select>
                  )}
                </label>
              </div>
              <button
                aria-label={`Kämpferpaar ${fighterName(fight.left)} gegen ${fighterName(fight.right)} löschen`}
                className="delete-button"
                type="button"
                onClick={() =>
                  setFights((current) =>
                    current.filter((_, fightIndex) => fightIndex !== index),
                  )
                }
              >
                Löschen
              </button>
            </div>
          ))}
          <button
            className="submit-button fight-export-button"
            type="button"
            onClick={exportFights}
          >
            Kämpfe als CSV exportieren
          </button>
        </section>
      )}
    </section>
  );
}
