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
      prev.includes(newFighter) ? prev : [...prev, newFighter],
    );
  };

  const removeFighter = (
    firstname: string,
    lastname: string,
    verein: Verein,
    altersklasse: Altersklasse,
    gewichtsklasse: Gewichtsklasse,
  ) => {
    setFighters(
      fighters.filter(
        (f) =>
          f.firstname !== firstname &&
          f.lastname !== lastname &&
          f.verein !== verein &&
          f.altersklasse !== altersklasse &&
          f.gewichtsklasse !== gewichtsklasse,
      ),
    );
  };

  const addAltersklasse = (alter: number) => {
    const newAltersklasse: Altersklasse = {
      klasse: "U" + alter,
    };
    setAltersklassen((prev) =>
      prev.includes(newAltersklasse)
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
      prev.includes(newGewichtsklasse)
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
      prev.includes(newVerein) ? prev : [...prev, newVerein],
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
      return;
    }
    setNotAllError(false);

    addVerein(vereinEntry);
    addGewichtsklasse(gewichtsklasseEntry);
    addAltersklasse(altersklasseEntry);

    const tmpVerein = vereine.find((v) => v.name === vereinEntry);
    const tmpAltersklasse = altersklassen.find(
      (a) => a.klasse === "U" + altersklasseEntry,
    );
    const tmpGewichtsklasse = gewichtsklassen.find(
      (g) => g.klasse === gewichtsklasseEntry + "Kg",
    );

    if (!tmpVerein || !tmpAltersklasse || !tmpGewichtsklasse) {
      return;
    }

    const tmpFigther: Fighter = {
      firstname: firstnameEntry,
      lastname: lastnameEntry,
      verein: tmpVerein,
      altersklasse: tmpAltersklasse,
      gewichtsklasse: tmpGewichtsklasse,
    };

    if (!tmpFigther) return;

    addFighter(tmpFigther);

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
  const showVereineSuggestions = isVereinFocused && filteredVereinSuggestions.length > 0;

  return (
    <>
      <div>
        <h3>Neue/n Kämpfer/in hinzufügen</h3>
        <div >
          <input
            placeholder="Vorname"
            value={firstnameEntry}
            onChange={(e) => setFirstnameEntry(e.target.value)}
          />
          <input
            placeholder="Nachname"
            value={lastnameEntry}
            onChange={(e) => setLastnameEntry(e.target.value)}
          />
          <div className="addVereinBox">
          <input
            placeholder="Verein"
            value={vereinEntry}
            onChange={(e) => setVereinEntry(e.target.value)}
            onFocus={() => setIsVereinFocused(true)}
            onBlur={() => setTimeout(() => setIsVereinFocused(false), 100)}
          />
          {showVereineSuggestions && (
            <div>
              {filteredVereinSuggestions.map(v => (
                  <div
                    key={v.name}
                    onMouseDown={() => setVereinEntry(v.name)}
                    >
                      {v.name}
                      
                      </div>
              ))}
              </div>
          )}
          </div>
        </div>
      </div>
    </>
  );
}
