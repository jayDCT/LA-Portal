// Yield Calculation Card Component
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { YieldInputFields } from "./YieldInputFields"

export function YieldCalculationCard({
  formData,
  viewMode,
  data,
  yieldResult,
  handleChange,
  handleCalculateYield,
  getCurrentUserRole
}) {
  return (
    <Card className="border-0 shadow-md bg-white max-h-[35vh] flex flex-col">
      <CardContent className="flex-1 overflow-y-auto p-4">
        {/* YIELD Display */}
        {data && !["tele_caller", "land_executive", "feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
          <div>
            <Label className="text-sm font-medium text-gray-700">Yield (%)</Label>
            <div className="p-2 bg-gray-50 border rounded-md mt-1">
              {yieldResult ?
                `${(yieldResult.yieldPercentage).toFixed(2)}%` :
                formData.yield || "-"
              }
            </div>
          </div>
        )}

        {/* Yield Input Fields */}
        {!["tele_caller", "land_executive", "feasibility_team", "l1_md", "cmo_cro", "legal", "liaison", "finance"].includes(getCurrentUserRole()) && (
          <YieldInputFields
            formData={formData}
            viewMode={viewMode}
            yieldResult={yieldResult}
            handleChange={handleChange}
            handleCalculateYield={handleCalculateYield}
          />
        )}
      </CardContent>
    </Card>
  )
}
