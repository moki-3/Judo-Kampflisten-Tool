import { useState } from "react";

const allItems = ["Apfel", "Banane", "Kirsche", "Mango"];

export default function SearchInput() {
  const [value, setValue] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const suggestions = allItems.filter(item =>
    item.toLowerCase().includes(value.toLowerCase())
  );

  const selectItem = (item: string) => {
    setValue(item);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(prev =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(prev =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    }

    if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      selectItem(suggestions[activeIndex]);
    }
  };

  return (
    <div style={{ position: "relative", width: 300 }}>
      <input
        value={value}
        onChange={e => {
          setValue(e.target.value);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Suche..."
      />

      {value && suggestions.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            border: "1px solid #ccc",
            background: "white",
            zIndex: 10
          }}
        >
          {suggestions.map((item, index) => (
            <div
              key={item}
              onMouseDown={() => selectItem(item)}
              style={{
                padding: "8px",
                cursor: "pointer",
                background: index === activeIndex ? "#eee" : "white"
              }}
            >
              {item}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}