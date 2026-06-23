import type { InsHTMLAttributes } from "react";
import "./addPage.css";
import { useState } from "react";

interface Verein {
  name: String;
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


  const addAltersklasse = (alter: number) => {
    const newAltersklasse: Altersklasse = {
        klasse: "U" + alter
    }
    setAltersklassen([...altersklassen, newAltersklasse]);
  };

  const addGewichtsklasse = (gewicht: number) => {
    const newGewichtsklasse: Gewichtsklasse = {
        klasse: gewicht + "Kg"
    }
    setGewichtsklassen([...gewichtsklassen, newGewichtsklasse]);
  }

  return (
    <>
      <div>AddPage</div>
    </>
  );
}
