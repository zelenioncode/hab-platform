import { Ellipsis } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useMainStore } from "@/store/mainStore";
import RessourcesButtonEditable from "./ResourcesButtonEditable";
import ObjectifRecapButtonEditable from "./ObjectifRecapButtonEditable";

export default function DropdownButtonEditable() {
  const [isOpen, setIsOpen] = useState(false);
  const store = useMainStore();

  const showDropdown = () => {
    setIsOpen(true);
  };

  const hideDropdown = () => {
    if (store.isAnyModalOpen()) {
      return;
    }
    setIsOpen(false);
  };



  return (
    <div className="relative">
      <motion.button
        onMouseEnter={showDropdown}
        onMouseLeave={hideDropdown}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="relative z-10"
      >
        <Ellipsis className="w-[3.3em] h-[3.3em] text-white" />
      </motion.button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseEnter={showDropdown}
          onMouseLeave={hideDropdown}
          className={`absolute top-full right-0 z-20 cursor-pointer ${isOpen && store.isAnyModalOpen() ? 'hidden' : ''
            }`}
        >
          {/* Pont invisible pour éviter la zone morte */}
          <div className="absolute -top-2 right-0 w-full h-2 bg-transparent" />

          <div className="bg-[#0f0f0f] backdrop-blur-sm rounded-lg border border-gray-800/50">
            <ul className="flex flex-col gap-y-2 p-4">
              <li onClick={hideDropdown}>
                <RessourcesButtonEditable hideDropdown={hideDropdown} />
              </li>
              <li onClick={hideDropdown}>
                <ObjectifRecapButtonEditable hideDropdown={hideDropdown} />
              </li>
              <li className="flex items-center gap-x-2">
              
                <span className="text-base">Whatsapp (soon)</span>
              </li>
              <li className="flex items-center gap-x-2">
              
              <span className="text-base">Cal.co (soon)</span>
            </li>
            </ul>
          </div>
        </motion.div>
      )}
    </div>
  );
}