import { useState } from "react";
import { useEffect } from "react";



type Method = "mamdani" | "tsukamoto";
type InputKey = "umur" | "screenTime" | "waktuTidur" | "tingkatStres";

type FormValues = Record<InputKey, string>;
type NumericInputs = Record<InputKey, number>;

type LinguisticSelection = Record<InputKey, string>;

const linguisticOptions: Record<InputKey, Array<{ value: string; label: string; rep: number }>> = {
  umur: [
    { value: "muda", label: "Muda", rep: 22 },
    { value: "dewasa", label: "Dewasa", rep: 32.5 },
    { value: "tua", label: "Tua", rep: 55 },
  ],
  screenTime: [
    { value: "rendah", label: "Rendah", rep: 2.5 },
    { value: "sedang", label: "Sedang", rep: 4.8 },
    { value: "tinggi", label: "Tinggi", rep: 8 },
  ],
  waktuTidur: [
    { value: "kurang", label: "Kurang", rep: 4.5 },
    { value: "normal", label: "Normal", rep: 6.5 },
    { value: "berlebih", label: "Berlebih", rep: 8.3 },
  ],
  tingkatStres: [
    { value: "rendah", label: "Rendah", rep: 2 },
    { value: "sedang", label: "Sedang", rep: 5 },
    { value: "tinggi", label: "Tinggi", rep: 8 },
  ],
};

const getDominantKeyForInput = (key: InputKey, numeric: number): string => {
  if (key === "umur") {
    const dMuda = muMuda(numeric);
    const dDewasa = muDewasa(numeric);
    const dTua = muTua(numeric);
    const max = Math.max(dMuda, dDewasa, dTua);
    if (max === dMuda) return "muda";
    if (max === dDewasa) return "dewasa";
    return "tua";
  }

  if (key === "screenTime") {
    const rendah = muRendah(numeric);
    const sedang = muSedangScreen(numeric);
    const tinggi = muTinggi(numeric);
    const max = Math.max(rendah, sedang, tinggi);
    if (max === rendah) return "rendah";
    if (max === sedang) return "sedang";
    return "tinggi";
  }

  if (key === "waktuTidur") {
    const kurang = muKurangTidur(numeric);
    const normal = muNormalTidur(numeric);
    const berlebih = muBerlebihTidur(numeric);
    const max = Math.max(kurang, normal, berlebih);
    if (max === kurang) return "kurang";
    if (max === normal) return "normal";
    return "berlebih";
  }

  // tingkatStres
  const rendah = muStresRendah(numeric);
  const sedang = muStresSedang(numeric);
  const tinggi = muStresTinggi(numeric);
  const max = Math.max(rendah, sedang, tinggi);
  if (max === rendah) return "rendah";
  if (max === sedang) return "sedang";
  return "tinggi";
};


type Rule = {

  name: string;
  antecedents: Array<{ key: InputKey; label: string }>;
  consequent: "buruk" | "cukup" | "baik";
};

type CalculationResult = {
  method: Method;
  score: number;
  summary: string;
  defuzzificationLabel: string;
  formula: string;
  rules: Array<{
    name: string;
    description: string;
    alpha: number;
    consequent: Rule["consequent"];
    z?: number;
    fuzzyDetails?: RuleFuzzyDetail[];
    tsukamotoDetails?: TsukamotoDetail[];
  }>;

};
type RuleFuzzyDetail = {
  key: InputKey;
  label: string;
  value: number;
  membership: number;
};

type TsukamotoDetail = {
  key: InputKey;
  label: string;
  value: number;
  membership: number;
};




const fieldMeta: Array<{
  key: InputKey;
  label: string;
  min: number;
  max: number;
  step: number;
  helper: string;
}> = [
  {
    key: "umur",
    label: "Umur",
    min: 15,
    max: 65,
    step: 1,
    helper: "Tahun",
  },
  {
    key: "screenTime",
    label: "Screen Time",
    min: 0,
    max: 10,
    step: 0.1,
    helper: "Jam/hari (0-10)",
  },
  {
    key: "waktuTidur",
    label: "Waktu Tidur",
    min: 3,
    max: 9,
    step: 0.1,
    helper: "Jam/malam",
  },
  {
    key: "tingkatStres",
    label: "Tingkat Stres",
    min: 1,
    max: 10,
    step: 0.1,
    helper: "Skala 1-10",
  },
];

// ===== UMUR =====
const muMuda = (x: number) => {
  if (x <= 15) return 1;
  if (x < 25) return (25 - x) / 10;
  return 0;
};

const muDewasa = (x: number) => {
  if (x <= 20 || x >= 45) return 0;
  if (x <= 32.5) return (x - 20) / 12.5;
  return (45 - x) / 12.5;
};

const muTua = (x: number) => {
  if (x <= 40) return 0;
  if (x < 65) return (x - 40) / 25;
  return 1;
};

// ===== SCREEN TIME =====
const muRendah = (x: number) => {
  if (x <= 2) return 1;
  if (x < 4) return (4 - x) / 2;
  return 0;
};

const muSedangScreen = (x: number) => {
  if (x <= 3 || x >= 6) return 0;
  if (x <= 4) return (x - 3) / 1;
  return (6 - x) / 2;
};

const muTinggi = (x: number) => {
  if (x <= 5) return 0;
  if (x < 10) return (x - 5) / 5;
  return 1;
};

// ===== STRES =====
const muStresRendah = (x: number) => {
  if (x <= 1) return 1;
  if (x < 3) return (3 - x) / 2;
  return 0;
};

const muStresSedang = (x: number) => {
  if (x <= 3 || x >= 7) return 0;
  if (x <= 5) return (x - 3) / 2;
  return (7 - x) / 2;
};

const muStresTinggi = (x: number) => {
  if (x <= 6) return 0;
  if (x < 10) return (x - 6) / 4;
  return 1;
};

// ===== WAKTU TIDUR =====
const muKurangTidur = (x: number) => {
  if (x <= 3) return 1;
  if (x >= 6) return 0;
  return (6 - x) / 3;
};

const muNormalTidur = (x: number) => {
  if (x <= 5 || x >= 8) return 0;
  if (x <= 6.5) return (x - 5) / 1.5;
  return (8 - x) / 1.5;
};

const muBerlebihTidur = (x: number) => {
  if (x <= 7) return 0;
  if (x >= 9) return 1;
  return (x - 7) / 2;
};




const mamdaniRules: Rule[] = [
  {
    "name": "R1",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R2",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R3",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R4",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R5",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R6",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R7",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R8",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R9",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R10",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R11",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R12",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R13",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R14",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R15",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R16",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R17",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R18",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R19",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R20",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R21",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R22",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R23",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R24",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R25",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R26",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R27",
    "antecedents": [
      {
        "key": "umur",
        "label": "muda"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R28",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R29",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R30",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R31",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R32",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R33",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R34",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R35",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R36",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R37",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R38",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R39",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R40",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R41",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R42",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R43",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R44",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R45",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R46",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R47",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R48",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R49",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R50",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R51",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R52",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R53",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R54",
    "antecedents": [
      {
        "key": "umur",
        "label": "dewasa"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R55",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R56",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R57",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R58",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R59",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R60",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R61",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R62",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R63",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "rendah"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R64",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R65",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R66",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R67",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R68",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R69",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R70",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R71",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R72",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "sedang"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R73",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R74",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R75",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "kurang"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R76",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "baik"
  },
  {
    "name": "R77",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R78",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "normal"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R79",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "rendah"
      }
    ],
    "consequent": "cukup"
  },
  {
    "name": "R80",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "sedang"
      }
    ],
    "consequent": "buruk"
  },
  {
    "name": "R81",
    "antecedents": [
      {
        "key": "umur",
        "label": "tua"
      },
      {
        "key": "screenTime",
        "label": "tinggi"
      },
      {
        "key": "waktuTidur",
        "label": "berlebih"
      },
      {
        "key": "tingkatStres",
        "label": "tinggi"
      }
    ],
    "consequent": "buruk"
  }
]


const tsukamotoRules: Rule[] = mamdaniRules;





const initialForm: FormValues = {
  umur: "24",
  screenTime: "4.5",
  waktuTidur: "7",
  tingkatStres: "4",
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const leftShoulder = (x: number, fullUntil: number, zeroFrom: number) => {
  if (x <= fullUntil) return 1;
  if (x >= zeroFrom) return 0;
  return (zeroFrom - x) / (zeroFrom - fullUntil);
};

const rightShoulder = (x: number, zeroUntil: number, fullFrom: number) => {
  if (x <= zeroUntil) return 0;
  if (x >= fullFrom) return 1;
  return (x - zeroUntil) / (fullFrom - zeroUntil);
};

const triangle = (x: number, a: number, b: number, c: number) => {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
};

const getFieldName = (key: InputKey) => {
  switch (key) {
    case "umur":
      return "Umur";
    case "screenTime":
      return "Screen Time";
    case "waktuTidur":
      return "Waktu Tidur";
    case "tingkatStres":
      return "Tingkat Stres";
  }
};

const formatDominanLabel = (display: string, min: number, max: number) =>
  `${display} (${min}-${max})`;

const getUmurLinguistikDominan = (umurValue: number) => {
  const labels = [
    { label: "Muda (< 25)", mu: muMuda(umurValue) },
    { label: "Dewasa (20-45)", mu: muDewasa(umurValue) },
    { label: "Tua (> 40)", mu: muTua(umurValue) },
  ];
  labels.sort((a, b) => b.mu - a.mu);
  return `Kategori ${labels[0].label}`;
};

const getScreenTimeLinguistikDominan = (value: number) => {
  const labels = [
    { label: "Rendah (< 3)", mu: muRendah(value) },
    { label: "Sedang (2-6)", mu: muSedangScreen(value) },
    { label: "Tinggi (> 5)", mu: muTinggi(value) },
  ];
  labels.sort((a, b) => b.mu - a.mu);
  return `Kategori ${labels[0].label}`;
};

const getWaktuTidurLinguistikDominan = (value: number) => {
  const labels = [
    { label: "Kurang (< 6)", mu: muKurangTidur(value) },
    { label: "Normal (5-8)", mu: muNormalTidur(value) },
    { label: "Berlebih (> 7)", mu: muBerlebihTidur(value) },
  ];
  labels.sort((a, b) => b.mu - a.mu);
  return `Kategori ${labels[0].label}`;
};

const getTingkatStresLinguistikDominan = (value: number) => {
  const labels = [
    { label: "Rendah (< 3)", mu: muStresRendah(value) },
    { label: "Sedang (3-7)", mu: muStresSedang(value) },
    { label: "Tinggi (> 6)", mu: muStresTinggi(value) },
  ];
  labels.sort((a, b) => b.mu - a.mu);
  return `Kategori ${labels[0].label}`;
};

type LabelKey = InputKey | "kualitasTidur";


const getLabelName = (key: LabelKey, label: string) => {
  if (key === "umur") {
    if (label === "muda") return "Muda";
    if (label === "dewasa") return "Dewasa";
    return "Tua";
  }

  if (key === "waktuTidur") {
    if (label === "kurang") return "Kurang";
    if (label === "normal") return "Normal";
    if (label === "berlebih") return "Berlebih";
  }

  if (label === "rendah") return "Rendah";
  if (label === "sedang") return "Sedang";
  if (label === "tinggi") return "Tinggi";

  if (label === "buruk") return "Buruk";
  if (label === "cukup") return "Cukup";
  if (label === "baik") return "Baik";

  return label;
};

const getMembership = (key: InputKey, label: string, value: number) => {
  switch (key) {
    case "umur":
      if (label === "muda") return muMuda(value);
      if (label === "dewasa") return muDewasa(value);
      return muTua(value);

    case "screenTime":
      if (label === "rendah") return muRendah(value);
      if (label === "sedang") return muSedangScreen(value);
      return muTinggi(value);

    case "tingkatStres":
      if (label === "rendah") return muStresRendah(value);
      if (label === "sedang") return muStresSedang(value);
      return muStresTinggi(value);

    case "waktuTidur":
      if (label === "kurang") return muKurangTidur(value);
      if (label === "normal") return muNormalTidur(value);
      return muBerlebihTidur(value);
  }
};


const getMamdaniOutputMembership = (
  label: Rule["consequent"],
  z: number
) => {
  // KURANG / BURUK
  if (label === "buruk") {
    return leftShoulder(z, 0, 40);
  }

  // NORMAL / CUKUP
  if (label === "cukup") {
    return triangle(z, 30, 50, 70);
  }

  // BERLEBIH / BAIK
  return rightShoulder(z, 60, 100);
};

const inverseTsukamoto = (label: Rule["consequent"], alpha: number) => {
  const a = clamp(alpha, 0, 1);

  if (label === "buruk") {
    // mu = (40 - z)/40 => z = 40(1-mu)
    return 40 * (1 - a);
  }

  if (label === "cukup") {
    // mu = (z-30)/40 => z = 30 + 40*mu
    return 30 + 20 * a;
  }

  // baik: mu = (z-60)/40 => z = 60 + 40*mu
  return 60 + 40 * a;
};



const describeRule = (rule: Rule) => {
  const premise = rule.antecedents
    .map(({ key, label }) => `${getFieldName(key)} ${getLabelName(key, label)}`)
    .join(" DAN ");

  return `IF ${premise} THEN Kualitas Tidur ${getLabelName("kualitasTidur", rule.consequent)}`;
};

const interpretScore = (score: number) => {
  if (score >= 60) {
    return {
      category: "Baik" as const,
      summary:
        "Kualitas tidur terindikasi baik. Pola tidur, stres, dan screen time relatif mendukung.",
    };
  }

  if (score >= 40) {
    return {
      category: "Cukup" as const,
      summary:
        "Kualitas tidur berada di level cukup.",
    };
  }

  return {
    category: "Buruk" as const,
    summary:
      "Kualitas tidur cenderung rendah.",
  };
};

const parseInputs = (
  form: FormValues,
): { ok: true; values: NumericInputs } | { ok: false; error: string } => {
const toNumber = (val: string) => Number(val.replace(",", "."));

const umur = toNumber(form.umur);
const screenTime = toNumber(form.screenTime);
const waktuTidur = toNumber(form.waktuTidur);
const tingkatStres = toNumber(form.tingkatStres);


  if ([umur, screenTime, waktuTidur, tingkatStres].some((value) => Number.isNaN(value))) {
    return { ok: false, error: "Semua field harus diisi dengan angka yang valid." };
  }

  return {
    ok: true,
    values: {
      umur,
      screenTime,
      waktuTidur,
      tingkatStres: clamp(tingkatStres, 1, 10),
    } satisfies NumericInputs,
  };
};

const calculateMamdani = (inputs: NumericInputs): CalculationResult => {
  
  const evaluatedRules = mamdaniRules.map((rule) => {
    const fuzzyDetails = rule.antecedents.map((item) => {
      
      const value = inputs[item.key];
      const membership = getMembership(item.key, item.label, value);
      

      return {
        key: item.key,
        label: item.label,
        value,
        membership,
      };
    });

    const alpha = Math.min(...fuzzyDetails.map((d) => d.membership));

    return {
      name: rule.name,
      description: describeRule(rule),
      alpha,
      consequent: rule.consequent,
      fuzzyDetails,
    };
  })
  .sort((a, b) => b.alpha - a.alpha);

let numerator = 0;
let denominator = 0;

const step = 0.01;

for (let z = 0; z <= 100; z += step) {
  const mu = evaluatedRules.reduce((max, rule) => {
    const imp = Math.min(
      rule.alpha,
      getMamdaniOutputMembership(rule.consequent, z)
    );

    return Math.max(max, imp);
  }, 0);

  numerator += z * mu * step;
  denominator += mu * step;
}

  const score = denominator === 0 ? 50 : numerator / denominator;
  const interpretation = interpretScore(score);

  return {
    method: "mamdani",
    score,
    summary: interpretation.summary,
    defuzzificationLabel: "Defuzzifikasi centroid dari agregasi output fuzzy.",
    formula: "Skor = Σ(z × μ(z)) / Σμ(z)",
    rules: evaluatedRules,
  };
};



const calculateTsukamoto = (inputs: NumericInputs): CalculationResult => {
  const evaluatedRules = tsukamotoRules
    .map((rule) => {
      const tsukamotoDetails = rule.antecedents.map((item) => {
        const value = inputs[item.key];
        const membership = getMembership(item.key, item.label, value);

        return {
          key: item.key,
          label: item.label,
          value,
          membership,
        };
      });

      const alpha = Math.min(...tsukamotoDetails.map((d) => d.membership));

      const z = inverseTsukamoto(rule.consequent, alpha);

      return {
        name: rule.name,
        description: describeRule(rule),
        alpha,
        consequent: rule.consequent,
        z,
        tsukamotoDetails,
      };
    })
    .sort((a, b) => b.alpha - a.alpha);

  const numerator = evaluatedRules.reduce(
    (sum, rule) => sum + rule.alpha * (rule.z ?? 0),
    0
  );

  const denominator = evaluatedRules.reduce(
    (sum, rule) => sum + rule.alpha,
    0
  );

  const score = denominator === 0 ? 50 : numerator / denominator;

  const interpretation = interpretScore(score);

  return {
    method: "tsukamoto",
    score,
    summary: interpretation.summary,

    defuzzificationLabel:
      "Defuzzifikasi rata-rata terbobot dari nilai z tiap rule aktif.",
    formula: "Skor = Σ(αi × zi) / Σαi",

    rules: evaluatedRules,
  };
};


const calculateFuzzy = (method: Method, inputs: NumericInputs) =>
  method === "mamdani" ? calculateMamdani(inputs) : calculateTsukamoto(inputs);

const linguisticRepresentativeValue = (key: InputKey, linguistic: string) => {
  const opt = linguisticOptions[key].find((o) => o.value === linguistic);
  return opt?.rep ?? 0;
};

export default function App() {
  const [method, setMethod] = useState<Method>("mamdani");

  const [formValues, setFormValues] = useState<FormValues>(initialForm);
  const [error, setError] = useState("");

  const [linguisticValues, setLinguisticValues] = useState<LinguisticSelection>({
    umur: "muda",
    screenTime: "sedang",
    waktuTidur: "normal",
    tingkatStres: "sedang",
  });

  const [result, setResult] = useState<CalculationResult | null>(
    calculateFuzzy("mamdani", {
      umur: 24,
      screenTime: 4.5,
      waktuTidur: 7,
      tingkatStres: 4,
    }),
  );


  const currentRuleSet = method === "mamdani" ? mamdaniRules : tsukamotoRules;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = parseInputs(formValues);

    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    setError("");
    setResult(calculateFuzzy(method, parsed.values));
  };

  const previewRules = currentRuleSet
    .map((rule) => {
      const details =
        result?.rules.find((r) => r.name === rule.name)?.fuzzyDetails ??
        result?.rules.find((r) => r.name === rule.name)?.tsukamotoDetails ??
        [];

      const alpha =
        result?.rules.find((r) => r.name === rule.name)?.alpha ?? 0;

      const z = result?.rules.find((r) => r.name === rule.name)?.z;

      return {
        name: rule.name,
        description: describeRule(rule),
        alpha,
        z,
        details,
      };
    })
    // urutkan rule aktif (alpha tertinggi) ke atas
    .sort((a, b) => b.alpha - a.alpha);





const resultTone = "border-indigo-200 bg-indigo-50 text-indigo-700";

useEffect(() => {
  const parsed = parseInputs(formValues);
  if (parsed.ok) {
    setResult(calculateFuzzy(method, parsed.values));
  }
}, [formValues, method]);

console.log(result?.score);




  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.16),_transparent_35%),linear-gradient(135deg,#f8fafc,#eef2ff,#f8fafc)] px-4 py-2 text-slate-800 md:px-8">
      <div className="mx-1 flex min-h-[calc(100vh-4rem)] max-w-1xl items-center justify-center">
        <div className="grid w-full gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.12)] backdrop-blur md:p-5">
            <div className="mb-2 flex flex-col gap-5 border-b border-slate-200/80 pb-2 md:flex-row md:items-center md:justify-between">
              <div className="space-y-3">
                <div>

                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                    Penentuan Kualitas Tidur
                  </h1>
                  
                </div>
              </div>

            </div>

            <form onSubmit={handleSubmit} className="space-y-1">
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Pilih Metode Fuzzy</h2>
                  <p className="text-sm text-slate-500">
                    Silahkan memilih model inferensi yang ingin diuji.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "mamdani" as const,
                      title: "Mamdani",
                      subtitle: "Defuzzifikasi centroid dari agregasi fuzzy output",
                    },
                    {
                      value: "tsukamoto" as const,
                      title: "Tsukamoto",
                      subtitle: "Defuzzifikasi weighted average dari nilai z tiap rule",
                    },
                  ].map((item) => {
                    const isActive = method === item.value;

                    return (
                      <label
                        key={item.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                          isActive
                            ? "border-indigo-500 bg-indigo-50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="method"
                          value={item.value}
                          checked={isActive}
                          onChange={() => setMethod(item.value)}
                          className="mt-1 h-4 w-4 accent-indigo-600"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{item.title}</p>
                          <p className="text-sm leading-6 text-slate-500">{item.subtitle}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Input Variabel</h2>
                  <p className="text-sm text-slate-500">
                    Masukkan nilai untuk keempat variabel. Nilai di luar rentang akan otomatis
                    disesuaikan ke batas nilai.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {fieldMeta.map((field) => {
                    const key = field.key;
                    const linguisticValue = linguisticValues[key];

                    return (
                      <label
                        key={field.key}
                        className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
                      >
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-slate-900">{field.label}</span>
                          <span className="text-xs text-slate-400">
                            {field.min} - {field.max}
                          </span>
                        </div>

                        <div className="mb-3">
                          

                          <select
                            value={linguisticValue}
                            onChange={(e) => {
                              const nextLinguistic = e.target.value;
                              const rep = linguisticRepresentativeValue(key, nextLinguistic);

                              setLinguisticValues((prev) => ({
                                ...prev,
                                [key]: nextLinguistic,
                              }));

                              setFormValues((prev) => ({
                                ...prev,
                                [key]: String(rep),
                              }));
                            }}
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                          >
                            {linguisticOptions[key].map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          type="number"
                          min={field.min}
                          max={field.max}
                          step={field.step}
                          value={formValues[key]}
                          onChange={(event) => {
                            const raw = event.target.value;
                            const parsed = Number(raw.replace(",", "."));
                            setFormValues((prev) => ({
                              ...prev,
                              [key]: raw,
                            }));

                            if (!Number.isNaN(parsed)) {
                              const nextDominant = getDominantKeyForInput(key, parsed);
                              setLinguisticValues((prev) => ({
                                ...prev,
                                [key]: nextDominant,
                              }));
                            }
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />

                        <p className="mt-2 text-xs text-slate-500">
  {(() => {
    const raw = String(formValues[key]);
    const parsed = Number(raw.replace(",", "."));

    if (Number.isNaN(parsed)) return field.helper;

    let hasil = "";

    if (key === "umur") hasil = getUmurLinguistikDominan(parsed);
    else if (key === "screenTime") hasil = getScreenTimeLinguistikDominan(parsed);
    else if (key === "waktuTidur") hasil = getWaktuTidurLinguistikDominan(parsed);
    else if (key === "tingkatStres") hasil = getTingkatStresLinguistikDominan(parsed);
    else hasil = field.helper;

    // Bersihkan kata "Kategori " dari string hasil
    const kategori = hasil.replace("Kategori ", "").trim();

    // Buat variabel baru untuk mengatur tampilan teksnya
    let displayKategori = kategori;

    // Cek apakah kategori bernilai 'Bawah' atau 'Atas' (case-insensitive)
    if (kategori.toLowerCase() === "bawah") {
      displayKategori = "<";
    } else if (kategori.toLowerCase() === "atas") {
      displayKategori = ">";
    }

    return (
      <>
        Kategori <strong>{displayKategori}</strong>
      </>
    );
  })()}
</p>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className=" flex-col gap-0 sm:flex-row sm:items-center ">
                <div>
                  {error ? (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {error}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-500">
                      
                    </p>
                  )}
                </div>
                

                
              </div>
            </form>
          </section>

          <section className="space-y-6">
            <div className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.12)] backdrop-blur md:p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                    Hasil Perhitungan
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-900">Kualitas Tidur</h2>
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {result?.method ?? method}
                </div>
              </div>

              {result && (
                <div className="space-y-2">
                  <div className={`rounded-2xl border p-3 ${resultTone}`}>
  <p className="text-xs font-semibold uppercase tracking-[0.14em]">
    Nilai Defuzzifikasi
  </p>

  <p className="mt-2 text-5xl font-bold tracking-tight">
    {result.score.toFixed(2)}
  </p>

  <div className="mt-2 flex flex-wrap items-center gap-2">
    <span className="rounded-full bg-white/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
      Skala 0 - 100
    </span>
  </div>
</div>

                  <div className="grid gap-4 md:grid-cols-2">
                    
                    
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">Interpretasi Sistem</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{result.summary}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.12)] backdrop-blur md:p-5">
              <div className="mb-4">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Rule Base
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">Preview Aturan Aktif</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Aturan berikut dipakai sebagai rule agar perhitungan fuzzy Mamdani dan Tsukamoto
                  dapat langsung dijalankan.
                </p>
              </div>

              <div className="max-h-[300px] overflow-y-auto pr-2">
                <div className="space-y-3">
                  {previewRules.map((rule) => (
                    <div
                      key={rule.name}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                    >
                      {/* HEADER RULE */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white uppercase">
                          {rule.name}
                        </span>

                        <div className="flex gap-2 text-xs font-semibold uppercase text-slate-500">
                          <span className="rounded-full bg-white px-3 py-1">
                            α = {rule.alpha.toFixed(3)}
                          </span>

                          {typeof rule.z === "number" && (
                            <span className="rounded-full bg-white px-3 py-1">
                              z = {rule.z.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* DESKRIPSI RULE */}
                      <p className="text-sm leading-6 text-slate-600">
                        {rule.description}
                      </p>

                      {/* FUZZIFIKASI DETAIL (Mamdani / Tsukamoto) */}
                      {rule.details?.length > 0 && (
                        <div className="mt-2 space-y-1 text-xs text-slate-600">
                          <p className="font-semibold">
                            Fuzzifikasi {method === "tsukamoto" ? "Tsukamoto" : "Mamdani"}:
                          </p>

                          {rule.details.map((d, i) => (
                            <div
                              key={i}
                              className="flex justify-between rounded bg-white px-3 py-1"
                            >
                              <span>
                                {getFieldName(d.key)} - {d.label}
                              </span>
                              <span className="font-mono">
                                μ = {d.membership.toFixed(3)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>






            </div>
          </section>
        </div>
      </div>
    </div>
  );
}