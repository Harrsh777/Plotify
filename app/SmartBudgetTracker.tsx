"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { motion } from "framer-motion";

const neighborhoods = [
  { name: "Husainabad", pricePerSqFt: 3000 },
  { name: "Olandganj", pricePerSqFt: 2800 },
  { name: "Kutchery", pricePerSqFt: 3200 },
  { name: "Shahganj", pricePerSqFt: 2500 },
  { name: "Mungra Badshahpur", pricePerSqFt: 2200 },
];

export default function SmartBudgetTracker() {
  const [budget, setBudget] = useState<number>(45);
  const [bhk, setBhk] = useState<number>(2);
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = () => {
    const budgetInLakh = budget * 100000;
    const filtered = neighborhoods.filter((area) => {
      const approxCost = area.pricePerSqFt * (bhk * 500); // Assume 500 sqft per BHK
      return approxCost <= budgetInLakh;
    });

    setResults(
      filtered.map((area) => {
        const propertyCost = area.pricePerSqFt * (bhk * 500);
        const registrationFee = propertyCost * 0.06;
        const hiddenCosts = propertyCost * 0.03;
        const totalCost = propertyCost + registrationFee + hiddenCosts;
        const emi = (totalCost - (budgetInLakh * 0.2)) / (20 * 12); // 20% down, 20 years loan

        return {
          name: area.name,
          propertyCost,
          registrationFee,
          hiddenCosts,
          totalCost,
          emi,
        };
      })
    );
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-br from-blue-50 to-blue-100">
      <motion.h1 
        className="text-4xl font-bold mb-6 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        🌍 Smart Budget Tracker - Jaunpur
      </motion.h1>

      <Card className="w-full max-w-2xl p-6 shadow-2xl rounded-2xl">
        <CardContent className="flex flex-col gap-4">
          <div>
            <label className="block mb-2 font-semibold">Your Total Budget (in Lakhs)</label>
            <Input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              placeholder="e.g. 45"
            />
          </div>

          <div>
            <label className="block mb-2 font-semibold">Desired Size (BHK)</label>
       
            <p className="text-sm text-gray-600 mt-2">Selected: {bhk} BHK</p>
          </div>

          <Button onClick={handleSearch} className="mt-4 bg-blue-600 hover:bg-blue-700">
            Find Best Fit Homes
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10 w-full max-w-4xl">
        {results.length > 0 ? (
          results.map((res, idx) => (
            <motion.div
              key={idx}
              className="p-6 rounded-2xl shadow-xl bg-white"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <h2 className="text-2xl font-bold mb-2">{res.name}</h2>
              <p><strong>Property Cost:</strong> ₹{(res.propertyCost/100000).toFixed(2)}L</p>
              <p><strong>Registration Fee:</strong> ₹{(res.registrationFee/100000).toFixed(2)}L</p>
              <p><strong>Hidden Costs:</strong> ₹{(res.hiddenCosts/100000).toFixed(2)}L</p>
              <p><strong>Total Estimated Cost:</strong> ₹{(res.totalCost/100000).toFixed(2)}L</p>
              <p><strong>EMI (20yrs):</strong> ₹{Math.round(res.emi)}</p>
            </motion.div>
          ))
        ) : (
          <p className="text-center col-span-2 text-gray-500">Enter your budget & BHK to see recommendations!</p>
        )}
      </div>
    </div>
  );
}
