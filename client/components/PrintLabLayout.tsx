import React from "react";

// Types
type LabTest = {
  id: string;
  patientId: string;
  patientName: string;
  testType: string;
  category: string;
  date: string;
  doctor: string;
  status: string;
  priority: string;
  results: { [key: string]: any };
  notes: string;
};

type Patient = {
  id: string | number;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
};

type Doctor = {
  id: number;
  name: string;
  specialization?: string;
};

interface PrintLabLayoutProps {
  labTest: LabTest;
  patient?: Patient;
  doctor?: Doctor;
}

// Lab Test Packages dengan nilai rujukan tetap (sama seperti di LabDepartment)
const labTestPackages = {
  Hematologi: {
    name: "Pemeriksaan Hematologi Lengkap",
    parameters: [
      { name: "Hemoglobin", unit: "g/dL", normalValue: "L: 13-18 g/dL, P: 12-16 g/dL" },
      { name: "Leukosit", unit: "u/L", normalValue: "3200-10000 u/L" },
      { name: "Eritrosit", unit: "Juta u/L", normalValue: "4.1-5.1 Juta u/L" },
      { name: "Trombosit", unit: "u/L", normalValue: "150000-450000 u/L" },
      { name: "Hematokrit", unit: "%", normalValue: "L: 40-50%, P: 35-45%" },
      { name: "Staff", unit: "%", normalValue: "0-4%" },
      { name: "Netrofil Segmen", unit: "%", normalValue: "40-71%" },
      { name: "Limfosit", unit: "%", normalValue: "23-50%" },
      { name: "Monosit", unit: "%", normalValue: "4-10%" },
      { name: "LED", unit: "mm/jam", normalValue: "L: 0-15/Jam, P: 0-20/Jam" }
    ]
  },
  "Kimia Darah": {
    name: "Pemeriksaan Kimia Darah",
    parameters: [
      { name: "SGOT", unit: "IU/L", normalValue: "4-40 IU/L" },
      { name: "SGPT", unit: "IU/L", normalValue: "7-56 IU/L" },
      { name: "Ureum", unit: "mg/dL", normalValue: "10-50 mg/dL" },
      { name: "Kreatinin", unit: "mg/dL", normalValue: "L: 0.5-1.1 mg/dL, P: 0.6-0.9 mg/dL" }
    ]
  },
  "Kimia Klinik": {
    name: "Profil Lipid",
    parameters: [
      { name: "Kolesterol Total", unit: "mg/dL", normalValue: "<200 mg/dL" },
      { name: "HDL", unit: "mg/dL", normalValue: ">40 mg/dL" },
      { name: "LDL", unit: "mg/dL", normalValue: "<100 mg/dL" },
      { name: "Trigliserida", unit: "mg/dL", normalValue: "<150 mg/dL" },
      { name: "Gula Darah Puasa", unit: "mg/dL", normalValue: "70-100 mg/dL" },
      { name: "Gula Darah 2PP", unit: "mg/dL", normalValue: "<140 mg/dL" }
    ]
  },
  Mikrobiologi: {
    name: "Pemeriksaan Mikrobiologi",
    parameters: [
      { name: "Bakteri", unit: "", normalValue: "Negatif" },
      { name: "Jamur", unit: "", normalValue: "Negatif" },
      { name: "Sensitivitas", unit: "", normalValue: "Sesuai hasil kultur" }
    ]
  },
  Serologi: {
    name: "Pemeriksaan Serologi",
    parameters: [
      { name: "HBsAg", unit: "", normalValue: "Non Reaktif" },
      { name: "Anti HIV", unit: "", normalValue: "Non Reaktif" },
      { name: "VDRL", unit: "", normalValue: "Non Reaktif" },
      { name: "Dengue NS1", unit: "", normalValue: "Negatif" }
    ]
  },
  Urinalisis: {
    name: "Pemeriksaan Urine Lengkap",
    parameters: [
      { name: "Warna", unit: "", normalValue: "Kuning Jernih" },
      { name: "Protein", unit: "", normalValue: "Negatif" },
      { name: "Glukosa", unit: "", normalValue: "Negatif" },
      { name: "Leukosit", unit: "/LPB", normalValue: "0-5 /LPB" },
      { name: "Eritrosit", unit: "/LPB", normalValue: "0-2 /LPB" }
    ]
  }
};

// Helper functions
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const getCurrentDate = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  return `${day}-${month}-${year}`;
};

// Function to get parameters for the selected category
const getTestParameters = (category: string) => {
  return labTestPackages[category as keyof typeof labTestPackages]?.parameters || [];
};

// Helper functions to determine if values are abnormal
function checkIfAbnormal(result: string, normalRange: string): boolean {
  if (!result || !normalRange || result === "-") return false;
  
  const numericResult = parseFloat(result);
  if (isNaN(numericResult)) return false;
  
  // Handle range like "13-18" or "L: 13-18 g/dL, P: 12-16 g/dL"
  const ranges = normalRange.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g);
  if (ranges && ranges.length > 0) {
    // Get first range for simplicity
    const range = ranges[0].match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
    if (range) {
      const min = parseFloat(range[1]);
      const max = parseFloat(range[2]);
      return numericResult < min || numericResult > max;
    }
  }
  
  if (normalRange.includes("<")) {
    const maxValue = parseFloat(normalRange.replace(/[<>]/g, ""));
    return numericResult > maxValue;
  }
  
  if (normalRange.includes(">")) {
    const minValue = parseFloat(normalRange.replace(/[<>]/g, ""));
    return numericResult < minValue;
  }
  
  return false;
}

function isHighValue(result: string, normalRange: string): boolean {
  const numericResult = parseFloat(result);
  if (isNaN(numericResult)) return false;
  
  const ranges = normalRange.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/g);
  if (ranges && ranges.length > 0) {
    const range = ranges[0].match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
    if (range) {
      const max = parseFloat(range[2]);
      return numericResult > max;
    }
  }
  
  if (normalRange.includes("<")) {
    const maxValue = parseFloat(normalRange.replace(/[<>]/g, ""));
    return numericResult > maxValue;
  }
  
  return false;
}

export const PrintLabLayout = React.forwardRef<HTMLDivElement, PrintLabLayoutProps>(
  ({ labTest, patient, doctor }, ref) => {
    const testParameters = getTestParameters(labTest.category);
    
    // Group parameters by main categories for better display
    const groupedParameters = () => {
      const groups: { [key: string]: any[] } = {};
      
      if (labTest.category === "Hematologi") {
        groups["Hematologi"] = testParameters.filter(p => 
          ["Hemoglobin", "Leukosit", "Eritrosit", "Trombosit", "Hematokrit"].includes(p.name)
        );
        groups["Diff count"] = testParameters.filter(p => 
          ["Staff", "Netrofil Segmen", "Limfosit", "Monosit"].includes(p.name)
        );
        groups["Laju Endap Darah"] = testParameters.filter(p => 
          ["LED"].includes(p.name)
        );
      } else if (labTest.category === "Kimia Darah") {
        groups["Kimia Darah"] = [];
        groups["Faal Hati"] = testParameters.filter(p => 
          ["SGOT", "SGPT"].includes(p.name)
        );
        groups["Faal Ginjal"] = testParameters.filter(p => 
          ["Ureum", "Kreatinin"].includes(p.name)
        );
      } else {
        groups[labTest.category] = testParameters;
      }
      
      return groups;
    };

    return (
      <div ref={ref}>
        <style type="text/css" media="print">
          {`
            @page { 
              size: A4; 
              margin: 15mm;
            }
            body, html { 
              margin: 0; 
              padding: 0; 
              font-family: Arial, sans-serif;
            }
            .no-print { 
              display: none; 
            }
            table {
              border-collapse: collapse;
              width: 100%;
            }
            th, td {
              border: 1px solid #000;
              padding: 4px 8px;
              text-align: left;
              font-size: 12px;
            }
            .abnormal {
              color: red;
              font-weight: bold;
            }
            .center {
              text-align: center;
            }
          `}
        </style>
        
        <div className="w-full bg-white text-black font-sans text-sm">
          
          {/* Header */}
          <div className="text-center mb-4">
            <h1 className="text-lg font-bold underline mb-4">HASIL PEMERIKSAAN LABORATORIUM</h1>
          </div>

          {/* Patient Information */}
          <div className="mb-4">
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
              <div className="flex">
                <span className="w-16 inline-block font-medium">Nama</span>
                <span className="mr-2">:</span>
                <span className="text-blue-600 font-medium">{labTest.patientName || patient?.name}</span>
              </div>
              <div className="flex">
                <span className="w-16 inline-block font-medium">Alamat</span>
                <span className="mr-2">:</span>
                <span className="text-blue-600">{patient?.address || "Warung Ceuri"}</span>
              </div>
              
              <div className="flex">
                <span className="w-16 inline-block font-medium">Umur</span>
                <span className="mr-2">:</span>
                <span>{patient?.age ? `${patient.age} Tahun` : "N/A Tahun"}</span>
              </div>
              <div className="flex">
                <span className="w-16 inline-block font-medium">Pengirim</span>
                <span className="mr-2">:</span>
                <span className="text-blue-600">{doctor?.name || labTest.doctor}</span>
              </div>
              
              <div className="flex">
                <span className="w-16 inline-block font-medium">Tanggal</span>
                <span className="mr-2">:</span>
                <span>{formatDate(labTest.date) || getCurrentDate()}</span>
              </div>
              <div className="flex">
                <span className="w-16 inline-block font-medium">No Lab</span>
                <span className="mr-2">:</span>
                <span className="text-blue-600">{labTest.id}</span>
              </div>
            </div>
          </div>

          {/* Test Results Table */}
          <div className="mb-6">
            <table className="w-full border-collapse border border-black">
              {/* Table Header */}
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border border-black font-bold text-center w-1/4">Pemeriksaan</th>
                  <th className="p-2 border border-black font-bold text-center w-1/4">Hasil</th>
                  <th className="p-2 border border-black font-bold text-center w-1/4">Nilai Rujukan</th>
                  <th className="p-2 border border-black font-bold text-center w-1/4">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {/* Test Results */}
                {Object.entries(groupedParameters()).map(([groupName, parameters]) => (
                  <React.Fragment key={groupName}>
                    {/* Group Header */}
                    <tr>
                      <td className="p-2 border border-black font-bold bg-gray-50" colSpan={4}>
                        {groupName}
                      </td>
                    </tr>

                    {/* Parameters */}
                    {parameters.map((param, index) => {
                      const result = labTest.results[param.name] || "";
                      const isAbnormal = checkIfAbnormal(result, param.normalValue);
                      
                      return (
                        <tr key={index}>
                          <td className="p-2 border border-black pl-4">- {param.name}</td>
                          <td className={`p-2 border border-black text-center font-medium ${isAbnormal ? 'text-red-600' : ''}`}>
                            {result || "-"}
                            {result && param.unit && ` ${param.unit}`}
                          </td>
                          <td className="p-2 border border-black text-center">{param.normalValue}</td>
                          <td className="p-2 border border-black text-center">
                            {isAbnormal && result ? (
                              <span className="text-red-600 font-bold">
                                {isHighValue(result, param.normalValue) ? "↑" : "↓"}
                              </span>
                            ) : ""}
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Catatan Section */}
          <div className="mb-6">
            <div className="font-bold mb-1">Catatan:</div>
            <div className="text-sm">{labTest.notes || "X"}</div>
          </div>

          {/* Footer */}
          <div className="flex justify-end mt-8">
            <div className="text-center">
              <div className="mb-1">Petugas Lab</div>
              <div className="h-16"></div>
              <div className="font-bold underline">
                {doctor?.name && doctor.specialization?.toLowerCase().includes('patologi') 
                  ? doctor.name 
                  : "Rizka Fuji Lestary, S.Tr. Kes"}
              </div>
            </div>
          </div>

          {/* Print Date Footer */}
          <div className="mt-8 text-xs text-gray-500 text-center">
            Dicetak pada: {getCurrentDate()} oleh {doctor?.name || "Dr. Sari Indah"}
          </div>
        </div>
      </div>
    );
  }
);

PrintLabLayout.displayName = "PrintLabLayout";