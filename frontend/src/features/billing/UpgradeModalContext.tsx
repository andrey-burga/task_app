import React, { createContext, useCallback, useContext, useState } from "react";
import { UpgradeModal } from "./components/UpgradeModal";

export interface UpgradeModalOptions {
  requiredPlan?: "pro" | "clinical";
  feature?: string;
  reason?: string;
}

interface UpgradeModalContextValue {
  isOpen: boolean;
  options: UpgradeModalOptions;
  openUpgradeModal: (options?: UpgradeModalOptions) => void;
  closeUpgradeModal: () => void;
}

const UpgradeModalContext = createContext<UpgradeModalContextValue | null>(null);

export const UpgradeModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<UpgradeModalOptions>({});

  const openUpgradeModal = useCallback((nextOptions: UpgradeModalOptions = {}) => {
    setOptions(nextOptions);
    setIsOpen(true);
  }, []);

  const closeUpgradeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <UpgradeModalContext.Provider
      value={{ isOpen, options, openUpgradeModal, closeUpgradeModal }}
    >
      {children}
      <UpgradeModal
        isOpen={isOpen}
        options={options}
        onClose={closeUpgradeModal}
      />
    </UpgradeModalContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useUpgradeModal(): UpgradeModalContextValue {
  const ctx = useContext(UpgradeModalContext);
  if (!ctx) {
    throw new Error("useUpgradeModal debe usarse dentro de UpgradeModalProvider");
  }
  return ctx;
}
