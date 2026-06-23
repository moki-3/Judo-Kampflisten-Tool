import { useMemo, useState } from "react";

const allSuggestions = ["Apfel", "Banane", "Kirsche", "Mango", "Birne"];

export default function SearchInput() {
  const [value, setValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const filteredSuggestions = useMemo(() => {
    if (!value) return allSuggestions;
    return allSuggestions.filter(item =>
      item.toLowerCase().includes(value.toLowerCase())
    );
  }, [value]);

  const showSuggestions = isFocused && filteredSuggestions.length > 0;

  return (
    <div style={{ position: "relative", width: 300 }}>
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setTimeout(() => setIsFocused(false), 100)}
        placeholder="Suche..."
      />

      {showSuggestions && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          border: "1px solid #ccc",
          background: "white",
          zIndex: 10
        }}>
          {filteredSuggestions.map(item => (
            <div
              key={item}
              onMouseDown={() => setValue(item)}
              style={{ padding: 8, cursor: "pointer" }}
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}