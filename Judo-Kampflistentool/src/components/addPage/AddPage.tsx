import type { InsHTMLAttributes } from "react";
import "./addPage.css";
import { use, useState, useMemo } from "react";

interface Verein {
  name: string;
}

interface Altersklasse {
  klasse: string;
}

interface Gewichtsklasse {
  klasse: string;
}

interface Fighter {
  firstname: string;
  lastname: string;
  verein: Verein;
  altersklasse: Altersklasse;
  gewichtsklasse: Gewichtsklasse;
}

export default function AddPage() {
  const [vereine, setVereine] = useState<Verein[]>([]);
  const [altersklassen, setAltersklassen] = useState<Altersklasse[]>([]);
  const [gewichtsklassen, setGewichtsklassen] = useState<Gewichtsklasse[]>([]);
  const [fighters, setFighters] = useState<Fighter[]>([]);

  const addFighter = (newFighter: Fighter) => {
    setFighters((prev) =>
      prev.some(
        (f) =>
          f.firstname === newFighter.firstname &&
          f.lastname === newFighter.lastname &&
          f.verein.name === newFighter.verein.name &&
          f.altersklasse.klasse === newFighter.altersklasse.klasse &&
          f.gewichtsklasse.klasse === newFighter.gewichtsklasse.klasse,
      )
        ? prev
        : [...prev, newFighter],
    );
  };

  const removeFighter = (
    firstname: string,
    lastname: string,
    verein: Verein,
    altersklasse: Altersklasse,
    gewichtsklasse: Gewichtsklasse,
  ) => {
    setFighters((prev) =>
      prev.filter(
        (f) =>
          !(
            f.firstname === firstname &&
            f.lastname === lastname &&
            f.verein.name === verein.name &&
            f.altersklasse.klasse === altersklasse.klasse &&
            f.gewichtsklasse.klasse === gewichtsklasse.klasse
          ),
      ),
    );
  };

  const addAltersklasse = (alter: number) => {
    const newAltersklasse: Altersklasse = {
      klasse: "U" + alter,
    };

    setAltersklassen((prev) =>
      prev.some((a) => a.klasse === newAltersklasse.klasse)
        ? prev
        : [...prev, newAltersklasse],
    );
  };

  const deleteAltersklasse = (alter: number) => {
    const filterAlter = "U" + alter;
    setAltersklassen(altersklassen.filter((a) => a.klasse !== filterAlter));
  };

  const addGewichtsklasse = (gewicht: number) => {
    const newGewichtsklasse: Gewichtsklasse = {
      klasse: gewicht + "Kg",
    };

    setGewichtsklassen((prev) =>
      prev.some((g) => g.klasse === newGewichtsklasse.klasse)
        ? prev
        : [...prev, newGewichtsklasse],
    );
  };

  const deleteGewichtsklasse = (gewicht: number) => {
    const deleteGewicht = gewicht + "Kg";
    setGewichtsklassen(
      gewichtsklassen.filter((g) => g.klasse !== deleteGewicht),
    );
  };

  const addVerein = (vereinsName: string) => {
    const newVerein: Verein = {
      name: vereinsName,
    };

    setVereine((prev) =>
      prev.some((v) => v.name === newVerein.name) ? prev : [...prev, newVerein],
    );
  };

  const deleteVerein = (vereinsName: string) => {
    setVereine(vereine.filter((v) => v.name !== vereinsName));
  };

  const [firstnameEntry, setFirstnameEntry] = useState("");
  const [lastnameEntry, setLastnameEntry] = useState("");
  const [vereinEntry, setVereinEntry] = useState("");
  const [altersklasseEntry, setAltersklasseEntry] = useState(0);
  const [gewichtsklasseEntry, setGewichtsklasseEntry] = useState(0);
  const [notAllError, setNotAllError] = useState(false);

  const add = () => {
    if (
      !firstnameEntry.trim() ||
      !lastnameEntry.trim() ||
      !vereinEntry.trim() ||
      altersklasseEntry === 0 ||
      gewichtsklasseEntry === 0
    ) {
      setNotAllError(true);
      setTimeout(() => setNotAllError(false), 5000)
      return;
    }

    setNotAllError(false);

    const tmpVerein: Verein = { name: vereinEntry };
    const tmpAltersklasse: Altersklasse = { klasse: "U" + altersklasseEntry };
    const tmpGewichtsklasse: Gewichtsklasse = {
      klasse: gewichtsklasseEntry + "Kg",
    };

    addVerein(vereinEntry);
    addGewichtsklasse(gewichtsklasseEntry);
    addAltersklasse(altersklasseEntry);

    const tmpFighter: Fighter = {
      firstname: firstnameEntry,
      lastname: lastnameEntry,
      verein: tmpVerein,
      altersklasse: tmpAltersklasse,
      gewichtsklasse: tmpGewichtsklasse,
    };

    addFighter(tmpFighter);

    setAltersklasseEntry(0);
    setFirstnameEntry("");
    setGewichtsklasseEntry(0);
    setLastnameEntry("");
    setVereinEntry("");
  };

  /*
    ich mache nicht, dass Vereine, Altersklassen und Gewichtsklassen manuell
    hinzufügt, sondern die werden automatisch zu den listen hinzugefügt, wenn 
    es sie bei einem fighter hinzugefügt werden.
  */

  const [isVereinFocused, setIsVereinFocused] = useState(false);
  const [isGewichtFocused, setIsGewichtFocused] = useState(false);
  const [isAlterFocused, setIsAlterFocused] = useState(false);

  const filteredVereinSuggestions = useMemo(() => {
    if (!vereinEntry) return vereine;
    return vereine.filter((v) =>
      v.name.toLowerCase().includes(vereinEntry.toLowerCase()),
    );
  }, [vereinEntry]);
  const showVereineSuggestions =
    isVereinFocused && filteredVereinSuggestions.length > 0;

  const filteredGewichtsSuggestions = useMemo(() => {
    if (!gewichtsklasseEntry) return gewichtsklassen;
    return gewichtsklassen.filter((g) =>
      g.klasse.toLowerCase().includes(gewichtsklasseEntry + ""),
    );
  }, [gewichtsklasseEntry]);
  const showGewichtsSuggestions =
    isGewichtFocused && filteredGewichtsSuggestions.length > 0;

  const filteredAltersklassen = useMemo(() => {
    if (!altersklasseEntry) return altersklassen;
    return altersklassen.filter((a) =>
      a.klasse.toLowerCase().includes(altersklasseEntry + ""),
    );
  }, [altersklasseEntry]);
  const showAltersklassenSuggestions =
    isAlterFocused && filteredAltersklassen.length > 0;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    add();
  };

  const editFighter = (
    firstname: string,
    lastname: string,
    verein: Verein,
    gewicht: Gewichtsklasse,
    alter: Altersklasse,
  ) => {
    removeFighter(firstname, lastname, verein, alter, gewicht);
    setFirstnameEntry(firstname);
    setLastnameEntry(lastname);
    setVereinEntry(verein.name);
    setGewichtsklasseEntry(parseInt(gewicht.klasse.replace("Kg", ""), 10));
    setAltersklasseEntry(parseInt(alter.klasse.replace("U", ""), 10));
  };

  

  return (
    <>
      <form onSubmit={handleSubmit}>
        <h3>Neue/n Kämpfer/in hinzufügen</h3>
        <div className="center">
          <div className="around-inputs">
            <div className="input-with-suggestion">
              <div className="input-with-label">
                Vorname
                <input
                  placeholder="Vorname"
                  value={firstnameEntry}
                  onChange={(e) => setFirstnameEntry(e.target.value)}
                />
              </div>
            </div>
            <div className="input-with-suggestion">
              <div className="input-with-label">
                Nachname
                <input
                  placeholder="Nachname"
                  value={lastnameEntry}
                  onChange={(e) => setLastnameEntry(e.target.value)}
                />
              </div>
            </div>
            <div className="input-with-suggestion">
              <div className="input-with-label">
                Verein
                <input
                  placeholder="Verein"
                  value={vereinEntry}
                  onChange={(e) => setVereinEntry(e.target.value)}
                  onFocus={() => setIsVereinFocused(true)}
                  onBlur={() =>
                    setTimeout(() => setIsVereinFocused(false), 100)
                  }
                />
              </div>
              {showVereineSuggestions && (
                <div className="around-suggestion">
                  <div className="suggestions-box">
                    {filteredVereinSuggestions.map((v) => (
                      <div
                        key={v.name}
                        onMouseDown={() => setVereinEntry(v.name)}
                      >
                        {v.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="input-with-suggestion">
              <div className="input-with-label">
                Gewichtsklasse
                <input
                  placeholder="Gewichstklasse"
                  type="number"
                  value={gewichtsklasseEntry}
                  onChange={(e) =>
                    setGewichtsklasseEntry(e.target.valueAsNumber)
                  }
                  onFocus={() => setIsGewichtFocused(true)}
                  onBlur={() =>
                    setTimeout(() => setIsGewichtFocused(false), 100)
                  }
                />
              </div>
              {showGewichtsSuggestions && (
                <div className="around-suggestion">
                  <div className="suggestions-box">
                    {filteredGewichtsSuggestions.map((g) => (
                      <div
                        key={g.klasse}
                        onMouseDown={() =>
                          setGewichtsklasseEntry(
                            parseInt(g.klasse.replace("Kg", ""), 10),
                          )
                        }
                      >
                        {g.klasse}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="input-with-suggestion">
              <div className="input-with-label">
                Altersklasse
                <input
                  placeholder="Altersklasse"
                  type="number"
                  value={altersklasseEntry}
                  onChange={(e) => setAltersklasseEntry(e.target.valueAsNumber)}
                  onFocus={() => setIsAlterFocused(true)}
                  onBlur={() => setTimeout(() => setIsAlterFocused(false), 100)}
                />
              </div>
              {showAltersklassenSuggestions && (
                <div className="around-suggestion">
                  <div className="suggestions-box">
                    {filteredAltersklassen.map((a) => (
                      <div
                        key={a.klasse}
                        onMouseDown={() =>
                          setAltersklasseEntry(
                            parseInt(a.klasse.replace("U", ""), 10),
                          )
                        }
                      >
                        {a.klasse}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="center">
          <button className="submit-button" type="submit">
            Hinzufügen
          </button>
        </div>
      </form>
      <div className="center">
        {notAllError && <p className="error-p">Bitte alle Felder ausfüllen!</p>}
      </div>

      <div className="around-fighter-list">
        {fighters.map((f) => (
          <div
            key={`${f.firstname}-${f.lastname}`}
            className="fighter-list-entry"
          >
            <h3>
              {f.firstname} {f.lastname}
            </h3>
            <div className="fighter-data">
              <p>Verein: {f.verein.name}</p>
              <p>Altersklasse: {f.altersklasse.klasse}</p>
              <p>Gewichtsklasse: -{f.gewichtsklasse.klasse}</p>
            </div>
            <div className="fighter-entry-buttons">
              <button className="edit-button"
                onClick={() =>
                  editFighter(
                    f.firstname,
                    f.lastname,
                    f.verein,
                    f.gewichtsklasse,
                    f.altersklasse,
                  )
                  
                }
              >
                Bearbeiten
              </button>
              <button className="delete-button"
                onClick={() =>
                  removeFighter(
                    f.firstname,
                    f.lastname,
                    f.verein,
                    f.altersklasse,
                    f.gewichtsklasse,
                  )
                }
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
