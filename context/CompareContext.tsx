import React, { createContext, useState } from "react";

export const CompareContext = createContext<any>(null);

export function CompareProvider({ children }: any) {

  const [compareProducts, setCompareProducts] = useState<any[]>([]);

  const addToCompare = (product:any) => {
    setCompareProducts((prev) => [
      ...prev,
      product
    ]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareProducts,
        addToCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}