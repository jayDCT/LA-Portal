// import { useState } from "react"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"
// import { Textarea } from "@/components/ui/textarea"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import { Card, CardContent } from "@/components/ui/card"
// import { Label } from "@/components/ui/label"

// export default function Leads() {
//   const [formData, setFormData] = useState({
//     mediatorType: "",
//     contactNumber: "",
//     mediatorName: "",
//     date: "",
//     location: "",
//     landName: "",
//     category: "",
//     source: "",
//     zone: "",
//     extent: "",
//     unit: "Acre",
//     propertyType: "",
//     fsi: "",
//     asp: "",
//     revenue: "",
//     remark: "",
//   })

//   const handleChange = (key, value) => {
//     setFormData({ ...formData, [key]: value })
//   }

//   const handleSubmit = () => {
//     console.log("Lead Data:", formData)
//   }

//   return (
//     <Card className="p-6">
//       <h2 className="text-xl font-semibold mb-6">Create Lead</h2>

//       <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-5">

//         {/* Contact */}
//         <div>
//           <Label>Contact Number</Label>
//           <Input placeholder="Enter Contact Number" />
//         </div>

//         <div>
//           <Label>Mediator Name</Label>
//           <Input placeholder="Mediator Name" />
//         </div>

//         <div>
//           <Label>Date</Label>
//           <Input type="date" />
//         </div>

//         <div>
//           <Label>Location</Label>
//           <Select onValueChange={(v) => handleChange("location", v)}>
//             <SelectTrigger>
//               <SelectValue placeholder="Select Location" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="chennai">Chennai</SelectItem>
//               <SelectItem value="bangalore">Bangalore</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>

//         <div>
//           <Label>Land Name</Label>
//           <Input placeholder="Land Name" />
//         </div>

//         <div>
//           <Label>Zone</Label>
//           <Input placeholder="Zone" />
//         </div>

//         <div>
//           <Label>Extent</Label>
//           <Input placeholder="Extent" />
//         </div>

//         <div>
//           <Label>Unit</Label>
//           <Select defaultValue="Acre">
//             <SelectTrigger>
//               <SelectValue />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="Acre">Acre</SelectItem>
//               <SelectItem value="Sqft">Sqft</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>

//         <div>
//           <Label>Property Type</Label>
//           <Select>
//             <SelectTrigger>
//               <SelectValue placeholder="Select Property Type" />
//             </SelectTrigger>
//             <SelectContent>
//               <SelectItem value="residential">Residential</SelectItem>
//               <SelectItem value="commercial">Commercial</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>

//         <div>
//           <Label>FSI</Label>
//           <Input />
//         </div>

//         <div>
//           <Label>ASP</Label>
//           <Input />
//         </div>

//         <div>
//           <Label>Total Revenue (Cr)</Label>
//           <Input />
//         </div>

//         <div className="md:col-span-3">
//           <Label>Remark</Label>
//           <Textarea placeholder="Enter remarks..." />
//         </div>

//         <div className="md:col-span-3 flex justify-end">
//           <Button onClick={handleSubmit}>Submit Lead</Button>
//         </div>
//       </CardContent>
//     </Card>
//   )
// }


import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TextArea } from "@/components/ui/textarea"
import {
  Select
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

export function Leads() {
  const [formData, setFormData] = useState({
    contactNumber: "",
    mediatorName: "",
    date: "",
    location: "",
    landName: "",
    zone: "",
    extent: "",
    unit: "Acre",
    propertyType: "",
    fsi: "",
    asp: "",
    revenue: "",
    remark: "",
  })

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = () => {
    console.log("Lead Data:", formData)
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-6">Create Lead</h2>

      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-5">

        <div>
          <Label>Contact Number</Label>
          <Input
            value={formData.contactNumber}
            onChange={(e) => handleChange("contactNumber", e.target.value)}
            placeholder="Enter Contact Number"
          />
        </div>

        <div>
          <Label>Mediator Name</Label>
          <Input
            value={formData.mediatorName}
            onChange={(e) => handleChange("mediatorName", e.target.value)}
            placeholder="Mediator Name"
          />
        </div>

        <div>
          <Label>Date</Label>
          <Input
            type="date"
            value={formData.date}
            onChange={(e) => handleChange("date", e.target.value)}
          />
        </div>

        <div>
          <Label>Location</Label>
          <Select onValueChange={(v) => handleChange("location", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chennai">Chennai</SelectItem>
              <SelectItem value="bangalore">Bangalore</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Land Name</Label>
          <Input
            value={formData.landName}
            onChange={(e) => handleChange("landName", e.target.value)}
            placeholder="Land Name"
          />
        </div>

        <div>
          <Label>Zone</Label>
          <Input
            value={formData.zone}
            onChange={(e) => handleChange("zone", e.target.value)}
            placeholder="Zone"
          />
        </div>

        <div>
          <Label>Extent</Label>
          <Input
            value={formData.extent}
            onChange={(e) => handleChange("extent", e.target.value)}
            placeholder="Extent"
          />
        </div>

        <div>
          <Label>Unit</Label>
          <Select
            value={formData.unit}
            onValueChange={(v) => handleChange("unit", v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Acre">Acre</SelectItem>
              <SelectItem value="Sqft">Sqft</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Property Type</Label>
          <Select onValueChange={(v) => handleChange("propertyType", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Property Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="residential">Residential</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>FSI</Label>
          <Input
            value={formData.fsi}
            onChange={(e) => handleChange("fsi", e.target.value)}
          />
        </div>

        <div>
          <Label>ASP</Label>
          <Input
            value={formData.asp}
            onChange={(e) => handleChange("asp", e.target.value)}
          />
        </div>

        <div>
          <Label>Total Revenue (Cr)</Label>
          <Input
            value={formData.revenue}
            onChange={(e) => handleChange("revenue", e.target.value)}
          />
        </div>

        <div className="md:col-span-3">
          <Label>Remark</Label>
          <TextArea
            value={formData.remark}
            onChange={(e) => handleChange("remark", e.target.value)}
            placeholder="Enter remarks..."
          />
        </div>

        <div className="md:col-span-3 flex justify-end">
          <Button onClick={handleSubmit}>Submit Lead</Button>
        </div>
      </CardContent>
    </Card>
  )
}
