import { useState } from "react";
import { MapPinned } from "lucide-react";
import NearestMandi from "../components/NearestMandi";
import PageHeader from "../components/ui/PageHeader";

function NearbyMandisPage({ liveLocation, crops = [], initialCommodity = "" }) {
  const [commodity, setCommodity] = useState(initialCommodity);

  return (
    <section className="nearby-mandis-page">
      <PageHeader
        eyebrow="FARMER SERVICES"
        title="Nearby mandis"
        description="Compare nearby markets using your current location and crop."
      />
      <div className="nearby-mandis-controls">
        <label htmlFor="nearby-mandi-crop">Crop or commodity</label>
        <select
          id="nearby-mandi-crop"
          value={commodity}
          onChange={(event) => setCommodity(event.target.value)}
        >
          <option value="">Select a crop</option>
          {crops.map((crop) => (
            <option key={crop.crop_id} value={crop.crop_name}>
              {crop.crop_name}
            </option>
          ))}
        </select>
      </div>
      <div className="nearby-mandis-note" role="note">
        <MapPinned size={12.75} aria-hidden="true" />
        Nearby market results require location access. Distances are straight-line
        estimates; confirm travel and prices with the market before selling.
      </div>
      <NearestMandi liveLocation={liveLocation} commodity={commodity} />
    </section>
  );
}

export default NearbyMandisPage;
