import React, { useState } from "react";
import { useEffect } from "react";

const steps = [
  { id: 1, label: "Basic Information" },
  { id: 2, label: "Address & Location" },
  { id: 3, label: "Contact Information" },
  { id: 4, label: "Facilities & Amenities" },
  { id: 5, label: "Room Details" },
  { id: 6, label: "Legal & Compliance Documents"},
  { id: 7, label: "Banking & Payment Details" },
  { id: 8, label: "Hotel Policies"},
  { id: 9, label: "Media Uploads"},
  { id: 10, label: "Platform Agreement"}
];

const upperFields = [
  "name",
  "legal_business_name",
  "registration_number",
  "description_short",
  "description_long",
  "address_line1",
  "address_line2",
  "city",
  "state",
  "nearby_landmarks",
  "nearby_poicestations",
  "country",
  "contact_name_as_aadhar_card",
  "designation",
  "pan_number",
  "bank_account_holder_name",
  "bank_name",
  "bank_branch",
  "bank_ifsc",
  "gst_number",
  "billing_address",
];

const initialForm = {
  hotel_id: "",
  name: "",
  legal_business_name: "",
  hotel_type: "",
  category: "",
  property_type: "",
  registration_type: "",
  establishment_year: "",
  registration_number: "",
  description_short: "",
  description_long: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  nearby_landmarks: "",
  nearby_poicestations: "",
  pin_code: "",
  country: "",
  latitude: "",
  longitude: "",
  contact_name_as_aadhar_card: "",
  designation: "",
  mobile_number: "",
  alternate_number: "",
  personal_email_address: "",
  hotel_communication_email_address: "",
  aadhar_number: "",
  pan_number: "",
  website_url: "",
  youtube_id: "",
  instagram_id: "",
  facebook_id: "",
  parking: false,
  restaurant: false,
  bar: false,
  swimming_pool: false,
  gym: false,
  conference_hall: false,
  banquet_hall: false,
  laundry_service: false,
  wifi: false,
  reception_24x7: false,
  room_service: false,
  wheelchair_access: false,
  cctv: false,
  fire_safety_compliance: false,
  bank_account_holder_name: "",
  bank_name: "",
  bank_branch: "",
  bank_account_number: "",
  bank_ifsc: "",
  upi_id: "",
  gst_number: "",
  billing_address: "",
  check_in_time: "",
  check_out_time: "",
  cancellation_policy: "",
  visitor_policy: "",
  local_id_acceptance: "",
  pet_policy: "",
  smoking_policy: "",
  video_url: "",
  terms_accepted: false,
  signature_name: "",
  submission_date: "",
};


const HotelRegistrationForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [visibleStart, setVisibleStart] = useState(0);
  // Mobile OTP States
const [otp, setOtp] = useState("");
const [isMobileVerified, setIsMobileVerified] = useState(false);
const [showOtpModal, setShowOtpModal] = useState(false);
const [showOtpChoice, setShowOtpChoice] = useState(false);
// Email OTP States
const [emailOtp, setEmailOtp] = useState("");
const [isEmailVerified, setIsEmailVerified] = useState(false);
const [showEmailOtpModal, setShowEmailOtpModal] = useState(false);
const [showEmailOtpChoice, setShowEmailOtpChoice] = useState(false);
// Hotel Email OTP States
const [hotelEmailOtp, setHotelEmailOtp] = useState("");
const [isHotelEmailVerified, setIsHotelEmailVerified] = useState(false);
const [showHotelEmailOtpModal, setShowHotelEmailOtpModal] = useState(false);
const [showHotelEmailOtpChoice, setShowHotelEmailOtpChoice] = useState(false);
//Room Type
const [expanded, setExpanded] = useState([true]);


const AMENITY_OPTIONS = [
  "AC", "TV", "HOT WATER", "MINI BAR", "WIFI", "KETTLE", "FRIDGE", "GARDEN"
];

//Room Details
const [roomTypes, setRoomTypes] = useState([
  {
    room_type: "",
    number_of_rooms: "",
    base_price: "",
    max_occupancy: "",
    amenities: "",        // fallback comma text
    amenities_selected: [], // array of selected amenities
    photos: []            // File objects
  }
]);

// Documents
const [legalExpanded, setLegalExpanded] = useState([true]);

//Legal and Compilance Details
const [legalDocs, setLegalDocs] = useState([
  {
    doc_type: "",
    file_url: "",
    file_type: "",
    file_name: ""
  }
]);
//Hotel Media
const [logoPreview, setLogoPreview] = useState(null);
const [hotelPhotosPreview, setHotelPhotosPreview] = useState([]);
const [media, setMedia] = useState({
  logo: null,
  photos: [],
  video_url: ""
});

//Hotel Agreement
const [agreement, setAgreement] = useState({
  terms_accepted: false,
  signature_name: "",
  submission_date: ""
});

//gst verification
const [isGstVerified, setIsGstVerified] = useState(false);
const [isGstCertVerified, setIsGstCertVerified] = useState(false);

const [showSuccessModal, setShowSuccessModal] = useState(false);

const addLegalDocument = () => {
  setLegalDocs(prev => [
    ...prev,
    { doc_type: "", file_url: "", file_type: "", file_name: "" }
  ]);
  setLegalExpanded(prev => [...prev, true]); // open new doc by default
};

const removeLegalDocument = (index) => {
  setLegalDocs(prev => {
    const copy = [...prev];
    copy.splice(index, 1);
    return copy;
  });
  setLegalExpanded(prev => {
    const copy = [...prev];
    copy.splice(index, 1);
    return copy;
  });
};

const toggleLegalExpand = (index) => {
  setLegalExpanded(prev => {
    const copy = [...prev];
    copy[index] = !copy[index];
    return copy;
  });
};

const verifyDocument = async (index) => {
  const doc = legalDocs[index];

  if (!doc.doc_type) {
    alert("Please select document type.");
    return;
  }

  if (!doc.file_url) {
    alert("Please upload a file first.");
    return;
  }

  try {
    // Fetch the uploaded file from server
    const blobFile = await fetch(doc.file_url).then((res) => res.blob());
    const fd = new FormData();
    fd.append("file", blobFile);

    let endpoint = "";

    // Map doc_type → backend verification API
    switch (doc.doc_type) {
      case "GST CERTIFICATE":
        endpoint = "http://localhost:8001/api/gst/verify-certificate";
        break;

      case "TRADE LICENSE":
        endpoint = "http://localhost:8001/api/trade-license/verify";
        break;

      case "FIRE SAFETY CERTIFICATE":
        endpoint = "http://localhost:8001/api/fire-safety/verify";
        break;

      case "FSSAI LICENSE":
        endpoint = "http://localhost:8001/api/fssai/verify";
        break;

      case "PAN CARD":
        fd.append("expected_pan", form.pan_number);
        endpoint = "http://localhost:8001/api/pan/verify";
        break;

      case "PROPERTY DOCUMENT":
        endpoint = "http://localhost:8001/api/property/verify";
        break;

      case "LEGAL CERTIFICATE":
        endpoint = "http://localhost:8001/api/legal-other/verify";
        break;

      case "AADHAAR CARD":
        fd.append("expected_aadhaar", form.aadhar_number);
        endpoint = "http://localhost:8001/api/aadhaar/verify";
        break;

      default:
        alert("Unknown document type");
        return;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      body: fd,
    });

    const data = await res.json();

    if (res.ok && data.valid) {
      alert(`${doc.doc_type} verified successfully!`);
    } else {
      alert(`Verification failed: ${data.message}`);
    }
  } catch (err) {
    console.error("Verification error:", err);
    alert("Something went wrong during verification.");
  }
};



const handleLegalDocChange = (index, field, value) => {
  const updated = [...legalDocs];
  updated[index][field] = value;
  setLegalDocs(updated);
};

const handleLegalFileUpload = async (index, file) => {
  if (!file) return;

  const fd = new FormData();
  fd.append("hotel_id", form.hotel_id);
  fd.append("document", file);

  try {
    const res = await fetch(
      "http://localhost:8001/api/hotels/hotels/documents/upload",
      {
        method: "POST",
        body: fd,
      }
    );

    const data = await res.json();

    const updated = [...legalDocs];
    updated[index].file_url = data.file_url;
    updated[index].file_name = file.name;
    updated[index].file_type = file.name.split(".").pop();

    setLegalDocs(updated);

  } catch (err) {
    console.error(err);
    alert("File upload failed.");
  }

};

const handleLogoUpload = (e) => {
  const file = e.target.files[0];

  if (file) {
    setMedia(prev => ({
      ...prev,
      logo: file
    }));
  }
  setLogoPreview(URL.createObjectURL(file));

};


const handleHotelPhotosUpload = (filesOrEvent) => {
  let filesArray = [];
  if (!filesOrEvent) return;

  if (filesOrEvent.target && filesOrEvent.target.files) {
    filesArray = Array.from(filesOrEvent.target.files);
  } else if (filesOrEvent instanceof FileList || Array.isArray(filesOrEvent)) {
    filesArray = Array.from(filesOrEvent);
  } else {
    return;
  }

  if (filesArray.length === 0) return;

  setMedia(prev => ({
    ...prev,
    photos: [...prev.photos, ...filesArray]
  }));

  setHotelPhotosPreview(prev => [
    ...prev,
    ...filesArray.map(file => URL.createObjectURL(file))
  ]);
};

const removeHotelPhoto = (index) => {
  setMedia(prev => ({
    ...prev,
    photos: prev.photos.filter((_, i) => i !== index)
  }));

  // revoke the objectURL to free memory
  setHotelPhotosPreview(prev => {
    const urlToRevoke = prev[index];
    if (urlToRevoke) {
      try { URL.revokeObjectURL(urlToRevoke); } catch(e) {}
    }
    return prev.filter((_, i) => i !== index);
  });
};

const handleTermsChange = (e) => {
  setAgreement(prev => ({
    ...prev,
    terms_accepted: e.target.checked
  }));
};

const toggleExpand = (index) => {
  setExpanded(prev => {
    const copy = [...prev];
    copy[index] = !copy[index];
    return copy;
  });
};

const removeRoomPhoto = (roomIndex, photoIndex) => {
  const updated = [...roomTypes];
  updated[roomIndex].photos = updated[roomIndex].photos.filter((_, i) => i !== photoIndex);
  setRoomTypes(updated);
};



// Outside of the component (after export default)
const modalStyle = {
  position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
  background: "rgba(0,0,0,0.2)", display: "flex",
  justifyContent: "center", alignItems: "center", zIndex: 9999
};
const modalBoxStyle = {
  background: "#fff",
  padding: 24,
  borderRadius: 10,
  minWidth: 270,
  boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
  textAlign: "center"
};


const handleSendOtp = async (method) => {
    if (form.mobile_number.length !== 10) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }
    setShowOtpChoice(false);

    try {
      const res = await fetch(
        `http://localhost:8001/api/auth/mobile/send-otp?hotel_id=${form.hotel_id}&phone=${form.mobile_number}&method=${method}`,
        {
          method: "POST",
        }
      );
      if (!res.ok) throw new Error("Failed to send OTP");
      alert(`OTP sent via ${method.toUpperCase()}`);
      setShowOtpModal(true); // Show OTP input box modal
    } catch (err) {
      console.error(err);
      alert("Failed to send OTP");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await fetch("http://localhost:8001/api/auth/mobile/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile_number: form.mobile_number, otp }),
      });
      if (!res.ok) throw new Error("Invalid OTP");
      setIsMobileVerified(true);
      setShowOtpModal(false);
      alert("Mobile Verified Successfully!");
    } catch (err) {
      alert("Incorrect OTP");
    }
  };




  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (upperFields.includes(name)) {
      updatedValue = value.toUpperCase();
    }

    if (["mobile_number", "alternate_number", "aadhar_number", "pin_code"].includes(name)) {
      updatedValue = value.replace(/\D/g, "");
    }

    setForm((prev) => ({ ...prev, [name]: updatedValue }));
  };

  // Checkbox handler for facilities
  const handleCheckbox = (e) => {
    const { name, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: checked }));
  };

  // Radio handler for fire safety (maps to boolean)
  const handleFireSafetyRadio = (value) => {
    setForm((prev) => ({ ...prev, fire_safety_compliance: value }));
  };

  const stepsPerPage = 3;

  const handleNextPage = () => {
  if (visibleStart + stepsPerPage < steps.length) {
    setVisibleStart(prev => prev + 1);  // move by 1 step
  }
};

const handlePrevPage = () => {
  if (visibleStart > 0) {
    setVisibleStart(prev => prev - 1);  // move by 1 step
  }
};

const handleRoomChange = (index, field, value) => {
  const updated = [...roomTypes];

  if (field === "room_type") value = value.toUpperCase();
  if (["number_of_rooms", "base_price", "max_occupancy"].includes(field)) {
    value = value.replace(/\D/g, "");
  }

  updated[index][field] = value;
  setRoomTypes(updated);
};

const handleRoomPhotos = (index, files) => {
  const updated = [...roomTypes];
  updated[index].photos = Array.from(files);
  setRoomTypes(updated);
};

const toggleAmenity = (index, amenity) => {
  const updated = [...roomTypes];
  const sel = updated[index].amenities_selected || [];
  if (sel.includes(amenity)) {
    updated[index].amenities_selected = sel.filter(a => a !== amenity);
  } else {
    updated[index].amenities_selected = [...sel, amenity];
  }
  // keep amenities text for backward compatibility
  updated[index].amenities = (updated[index].amenities_selected || []).join(", ");
  setRoomTypes(updated);
};

const addRoomType = () => {
  setRoomTypes([
    ...roomTypes,
    {
      room_type: "",
      number_of_rooms: "",
      base_price: "",
      max_occupancy: "",
      amenities: "",
      amenities_selected: [],
      photos: []
    }
  ]);
};

const validateGSTNumber = async () => {
  setIsGstVerified(false);

  try {
    const res = await fetch(
      `http://localhost:8001/api/gst/verify-gst-number?gstin=${form.gst_number}`
    );
    const data = await res.json();

    if (!res.ok) {
      alert(data.detail);
      return;
    }

    setIsGstVerified(true);
    alert("GST Verified!");

  } catch (err) {
    alert("Failed to verify GST");
  }
};


  // Required fields for each step
  const isStepValid = (step) => {
    if (step === 1) {
      return (
        form.name.trim() &&
        form.hotel_type.trim() &&
        form.category.trim() &&
        form.property_type.trim() &&
        form.registration_type.trim()
      );
    }
    if (step === 2) {
      return (
        form.address_line1.trim() &&
        form.city.trim() &&
        form.state.trim() &&
        form.pin_code.trim() &&
        form.country.trim()
      );
    }
    if (step === 3) {
      return (
        form.contact_name_as_aadhar_card.trim() &&
        form.mobile_number.trim() &&
        form.personal_email_address.trim() &&
        form.hotel_communication_email_address.trim() &&
        form.aadhar_number.length === 12
      );
    }
    if (step === 4) {
      // Facilities are optional; always valid
      return true;
    }
    if (step === 5) {
  return roomTypes.every(r =>
    r.room_type.trim() &&
    r.number_of_rooms &&
    r.base_price &&
    r.max_occupancy &&
    r.amenities.trim() &&
    r.photos.length > 0
  );
}
if (step === 6) {
  return legalDocs.every(
    d =>
      d.doc_type.trim() &&
      d.file_url.trim()
  );
}
if (step === 7) {
  return (
    form.bank_account_holder_name &&
    form.bank_name &&
    form.bank_branch &&
    form.bank_account_number &&
    form.bank_ifsc &&
    form.gst_number &&
    form.billing_address
  );
}
if (step === 8) {
  return (
    form.check_in_time &&
    form.check_out_time &&
    form.cancellation_policy &&
    form.visitor_policy &&
    form.local_id_acceptance &&
    form.pet_policy &&
    form.smoking_policy
  );
}
if (step === 9) {
  return (
    logoPreview &&
    hotelPhotosPreview.length > 0 &&
    form.video_url.trim()
  );
}

if (step === 10) {
  return (
    agreement.terms_accepted === true &&
    agreement.signature_name &&
    agreement.signature_name.trim().length > 0 &&
    agreement.submission_date
  );
}
    return false;
  };


  const markStepCompleted = (step) => {
    setCompletedSteps((prev) =>
      prev.includes(step) ? prev : [...prev, step]
    );
  };

  const handleNext = async () => {
    if (!isStepValid(currentStep)) return;

    markStepCompleted(currentStep);

    if (currentStep < 10) {
      setCurrentStep((s) => s + 1);
    } else {
       markStepCompleted(currentStep);

  // optionally clear draft (you already saved step-wise)
  localStorage.removeItem("hotelRegistrationDraft");
  localStorage.removeItem("hotelRegistrationStep");

  // show success modal
  setShowSuccessModal(true);
    }
  };

  const uploadRoomPhotosToServer = async (hotelId, files) => {
  if (!files || files.length === 0) return [];
  const fd = new FormData();
  fd.append("hotel_id", hotelId);
  for (let i=0;i<files.length;i++) {
    fd.append("photos", files[i]); // backend expects multiple fields named 'photos'
  }

  const res = await fetch("http://localhost:8001/api/hotels/hotels/room-type/upload-photos", {
    method: "POST",
    body: fd
  });

  if (!res.ok) {
    throw new Error("Photo upload failed");
  }

  const data = await res.json();
  // expect { urls: ["...","..."] }
  return data.urls || [];
};


  const handleSave = async () => {
    let endpoint = "";
    let payload = {};
    let method = "POST";

    if (currentStep === 1) {
      endpoint = "http://localhost:8001/api/hotels/hotels/draft-insert";
      payload = {
        id: form.hotel_id,
        name: form.name,
        legal_business_name: form.legal_business_name,
        hotel_type: form.hotel_type,
        category: form.category,
        property_type: form.property_type,
        establishment_year: form.establishment_year,
        registration_number: form.registration_number,
        description_short: form.description_short,
        description_long: form.description_long,
      };
      method = "POST";
    } else if (currentStep === 2) {
      endpoint = "http://localhost:8001/api/hotels/hotels/update-address";
      payload = {
        hotel_id: form.hotel_id,
        address_line1: form.address_line1,
        address_line2: form.address_line2,
        city: form.city,
        state: form.state,
        pin_code: form.pin_code,
        country: form.country,
        latitude: form.latitude,
        longitude: form.longitude,
        nearby_landmarks: form.nearby_landmarks,
        nearby_police_station: form.nearby_police_station,
      };
      method = "PUT";
    } else if (currentStep === 3) {
      endpoint = "http://localhost:8001/api/hotels/hotels/update-contact";
      payload = {
        hotel_id: form.hotel_id,
        contact_name_as_aadhar_card: form.contact_name_as_aadhar_card,
        designation: form.designation,
        mobile_number: form.mobile_number,
        alternate_number: form.alternate_number,
        personal_email_address: form.personal_email_address,
        hotel_communication_email_address: form.hotel_communication_email_address,
        aadhar_number: form.aadhar_number,
        pan_number: form.pan_number,
        website_url: form.website_url,
        youtube_official_id: form.youtube_id,
        instagram_id: form.instagram_id,
        facebook_id: form.facebook_id
      };
      method = "PUT";
    } else if (currentStep === 4) {
      // Step 4: update facilities
      endpoint = "http://localhost:8001/api/hotels/hotels/update-facilities";
      payload = {
        hotel_id: form.hotel_id,
        parking: form.parking,
        restaurant: form.restaurant,
        bar: form.bar,
        swimming_pool: form.swimming_pool,
        gym: form.gym,
        conference_hall: form.conference_hall,
        banquet_hall: form.banquet_hall,
        laundry_service: form.laundry_service,
        wifi: form.wifi,
        reception_24x7: form.reception_24x7,
        room_service: form.room_service,
        wheelchair_access: form.wheelchair_access,
        cctv: form.cctv,
        fire_safety_compliance: form.fire_safety_compliance,
      };
      method = "PUT";
    } 
    else if (currentStep === 5) {
    if (!form.hotel_id) {
      alert("Please save hotel basic info first (Step 1) to obtain hotel_id.");
      return;
    }

    try {
      // 1) Upload photos per room and collect URLs
      const roomsPayload = [];
      for (const r of roomTypes) {
        // validate locally too
        if (!r.room_type || !r.number_of_rooms || !r.base_price || !r.max_occupancy || (!r.photos || r.photos.length===0)) {
          alert("Please fill all required room details and upload photos.");
          return;
        }

        let photoUrls = [];
        if (r.photos && r.photos.length > 0) {
          photoUrls = await uploadRoomPhotosToServer(form.hotel_id, r.photos);
        }

        roomsPayload.push({
          hotel_id: form.hotel_id,
          room_type: r.room_type,
          number_of_rooms: Number(r.number_of_rooms),
          base_price: Number(r.base_price),
          max_occupancy: Number(r.max_occupancy),
          amenities: (r.amenities_selected && r.amenities_selected.length>0) ? r.amenities_selected.join(", ") : (r.amenities || ""),
          photos: photoUrls
        });
      }

      // 2) Call bulk insert endpoint
      const res = await fetch("http://localhost:8001/api/hotels/hotels/room-type/create-multiple", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotel_id: form.hotel_id, room_types: roomsPayload })
      });

      if (!res.ok) {
        const txt = await res.text();
        console.error("room save failed", txt);
        alert("Failed to save room details");
        return;
      }

      alert("Room details saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save room details: " + err.message);
    }

    return;
  }
  else if (currentStep === 6) {

  const docsPayload = legalDocs.map(doc => ({
    hotel_id: form.hotel_id,
    doc_type: doc.doc_type,
    file_url: doc.file_url,
    file_type: doc.file_type,
  }));

  const res = await fetch(
    "http://localhost:8001/api/hotels/hotels/documents/save",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(docsPayload),
    }
  );

}
else if (currentStep === 7) {
  endpoint = "http://localhost:8001/api/hotels/hotels/update-banking";
  payload = {
    hotel_id: form.hotel_id,
    bank_account_holder_name: form.bank_account_holder_name,
    bank_name: form.bank_name,
    bank_branch: form.bank_branch,
    bank_account_number: form.bank_account_number,
    bank_ifsc: form.bank_ifsc,
    upi_id: form.upi_id,
    gst_number: form.gst_number,
    billing_address: form.billing_address,
  };
  method = "PUT";
} else if (currentStep === 8) {
  endpoint = "http://localhost:8001/api/hotels/hotels/update-policies";
  const toBool = (val) => {
    if (!val) return null;
    if (val === "YES" || val === "ALLOWED") return true;
    if (val === "NO" || val === "NOT ALLOWED") return false;
    return null;
  };
  payload = {
    hotel_id: form.hotel_id,
    check_in_time: form.check_in_time || null,
    check_out_time: form.check_out_time || null,
    cancellation_policy: form.cancellation_policy || "",
    visitor_policy: form.visitor_policy || "",
    local_id_acceptance: toBool(form.local_id_acceptance),
    pet_policy: toBool(form.pet_policy),
    smoking_policy: form.smoking_policy || ""
  };
  method = "PUT";
}
else if (currentStep === 9) {
  if (!form.hotel_id) {
    alert("Hotel ID missing. Complete Step 1.");
    return;
  }

  // 1️⃣ Upload logo
  let logoResponse = null;
  if (media.logo) {
    const fdLogo = new FormData();
    fdLogo.append("hotel_id", form.hotel_id);
    fdLogo.append("file", media.logo);

    const res = await fetch("http://localhost:8001/api/hotels/hotels/media/upload-logo", {
      method: "POST",
      body: fdLogo
    });

    logoResponse = await res.json();
  }

  // 2️⃣ Upload photos
  let photoResponses = [];
  if (media.photos.length > 0) {
    const fdPhotos = new FormData();
    fdPhotos.append("hotel_id", form.hotel_id);
    media.photos.forEach(f => fdPhotos.append("photos", f));

    const res = await fetch("http://localhost:8001/api/hotels/hotels/media/upload-photos", {
      method: "POST",
      body: fdPhotos
    });

    photoResponses = await res.json();
  }

  // 3️⃣ Save metadata
  const metaData = [];

  if (logoResponse) {
    metaData.push({
      hotel_id: form.hotel_id,
      media_type: "logo",
      file_name: logoResponse.file_name,
      mime_type: logoResponse.mime_type,
      url: logoResponse.url,
      description: "hotel logo",
      is_primary: true
    });
  }

  photoResponses.forEach(p => {
    metaData.push({
      hotel_id: form.hotel_id,
      media_type: "photo",
      file_name: p.file_name,
      mime_type: p.mime_type,
      url: p.url,
      description: "hotel photo",
      is_primary: false
    });
  });

  // Add video URL
  if (media.video_url.trim() !== "") {
    metaData.push({
      hotel_id: form.hotel_id,
      media_type: "video",
      file_name: "",
      mime_type: "url",
      url: media.video_url,
      description: "video url",
      is_primary: false
    });
  }

  await fetch("http://localhost:8001/api/hotels/hotels/media/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(metaData)
  });

  alert("Media Uploaded Successfully!");
}

else if (currentStep === 10) {
  endpoint = "http://localhost:8001/api/hotels/hotels/update-platform-agreement";
  payload = {
    hotel_id: form.hotel_id,
    terms_accepted: agreement.terms_accepted,
    signature_name: agreement.signature_name,
    submission_date: agreement.submission_date
  };
  method = "PUT";
}


    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        alert("Saved to database!");
      } else {
        alert("Failed to save. Server error.");
      }
    } catch (err) {
      alert("Failed to save. Network error.");
    }
  };


  const stepButtonClass = (stepId) => {
    const isActive = currentStep === stepId;
    const isCompleted = completedSteps.includes(stepId);

    if (isCompleted) {
      return "bg-gray-200 text-gray-700 border-gray-300";
    }
    if (isActive) {
      return "bg-blue-500 text-white border-blue-600";
    }
    return "bg-gray-200 text-gray-700 border-gray-300";
  };

  const nextButtonClass = isStepValid(currentStep)
    ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
    : "bg-blue-200 text-blue-500 cursor-not-allowed";

 // Load saved data on first mount
useEffect(() => {
  const savedForm = JSON.parse(localStorage.getItem("hotelRegistrationDraft"));
  const savedStep = parseInt(localStorage.getItem("hotelRegistrationStep"));

  if (savedForm) {
    setForm(savedForm);
  } else {
    setForm((prev) => ({
      ...prev,
      hotel_id: "HT" + Math.floor(1000 + Math.random() * 9000),
    }));
  }

  if (savedStep) {
    setCurrentStep(savedStep);
  }
}, []);

// Store form automatically
useEffect(() => {
  if (form.hotel_id) {
    localStorage.setItem("hotelRegistrationDraft", JSON.stringify(form));
  }
}, [form]);

// Store current step automatically
useEffect(() => {
  localStorage.setItem("hotelRegistrationStep", currentStep);
}, [currentStep]);

const handleSendEmailOtp = async () => {
  if (!form.personal_email_address.includes("@")) {
    alert("Please enter a valid email");
    return;
  }
  setShowEmailOtpChoice(false);

  try {
    const res = await fetch(
      "http://localhost:8001/api/auth/email/send-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotel_id: form.hotel_id,
          email: form.personal_email_address,
        })
      }
    );

    if (!res.ok) throw new Error("Failed to send email OTP");

    alert("OTP sent to your email");
    setShowEmailOtpModal(true);

  } catch (err) {
    console.error(err);
    alert("Failed to send OTP");
  }
};

// ---------------- EMAIL OTP VERIFY ----------------
const handleVerifyEmailOtp = async () => {
  try {
    const res = await fetch(
      "http://localhost:8001/api/auth/email/verify-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotel_id: form.hotel_id,
          otp: emailOtp
        })
      }
    );

    if (!res.ok) throw new Error("Invalid OTP");

    alert("Email verified successfully!");
    setIsEmailVerified(true);
    setShowEmailOtpModal(false);

  } catch (err) {
    alert("Incorrect OTP");
  }
};

const handleSendHotelEmailOtp = async () => {
  if (!form.hotel_communication_email_address.includes("@")) {
    alert("Please enter a valid email");
    return;
  }
  setShowHotelEmailOtpChoice(false);

  try {
    const res = await fetch(
      "http://localhost:8001/api/auth/hotel-email/send-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotel_id: form.hotel_id,
          email: form.hotel_communication_email_address,
        })
      }
    );

    if (!res.ok) throw new Error("Failed to send email OTP");

    alert("OTP sent to your email");
    setShowHotelEmailOtpModal(true);

  } catch (err) {
    console.error(err);
    alert("Failed to send OTP");
  }
};

// ---------------- EMAIL OTP VERIFY ----------------
const handleVerifyHotelEmailOtp = async () => {
  try {
    const res = await fetch(
      "http://localhost:8001/api/auth/hotel-email/verify-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotel_id: form.hotel_id,
          otp: hotelEmailOtp
        })
      }
    );

    if (!res.ok) throw new Error("Invalid OTP");

    alert("Email verified successfully!");
    setIsHotelEmailVerified(true);
    setShowHotelEmailOtpModal(false);

  } catch (err) {
    alert("Incorrect OTP");
  }
};


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-2 sm:p-4">
      <div className="w-full max-w-5xl bg-white rounded-xl shadow-md p-4 sm:p-6 md:p-8">
        {/* Header */}
        <h1 className="text-2xl md:text-3xl font-semibold mb-4 text-gray-800 text-left">
          Hotel Registration Form
        </h1>

     {/* STEP TABS WITH PAGINATION */}
     <div className="sm:hidden flex gap-3 overflow-x-auto scrollbar-hide pb-3">
  {steps.map((step) => (
    <button
      key={step.id}
      onClick={() => setCurrentStep(step.id)}
      className={`min-w-[130px] px-4 py-2 rounded-lg text-sm font-medium transition 
        ${currentStep === step.id ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-700"}`}
      style={{
            clipPath:
               "polygon(0 0, 100% 0, calc(100% - 25px) 50%, 100% 100%, 0 100%, 25px 50%)",
          }}
    >
      Step {step.id}
      <div className="text-xs opacity-80">{step.label}</div>
    </button>
  ))}
</div>

{/* ===== DESKTOP STEPS (Your existing UI) ===== */}
<div className="hidden sm:flex items-center justify-center w-full mb-6 gap-2 select-none">
  {/* ← arrow */}
  <button
    onClick={handlePrevPage}
    disabled={visibleStart === 0}
    className="px-3 py-2 bg-gray-200 rounded disabled:opacity-40"
  >
    ←
  </button>

  {/* Steps (Paginated) */}
  <div className="flex flex-1 justify-center gap-2">
    {steps.slice(visibleStart, visibleStart + stepsPerPage).map((step) => {
      const isActive = currentStep === step.id;
      return (
        <div
          key={step.id}
          onClick={() => setCurrentStep(step.id)}
          className={`relative flex-1 text-center py-3 font-medium cursor-pointer transition
          ${isActive ? "bg-blue-600 text-white" : "bg-gray-300 text-gray-700"}`}
          style={{
            clipPath:
               "polygon(0 0, 100% 0, calc(100% - 25px) 50%, 100% 100%, 0 100%, 25px 50%)",
          }}
        >
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">Step {step.id}</span>
            <span className="text-xs">{step.label}</span>
          </div>
        </div>
      );
    })}
  </div>

  {/* → arrow */}
  <button
    onClick={handleNextPage}
    disabled={visibleStart + stepsPerPage >= steps.length}
    className="px-3 py-2 bg-gray-200 rounded disabled:opacity-40"
  >
    →
  </button>
</div>

        {/* Form Content */}
        <div className="rounded-lg p-4 md:p-6 bg-gray-50 border-2 border-blue-500 border-dotted">
          {currentStep === 1 && (
            <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  {/* Hotel ID */}
  <div>
    <label className="block text-sm font-medium mb-1 text-left">
      Hotel ID
    </label>
    <input
      name="hotel_id"
      value={form.hotel_id}
      readOnly
      className="w-full border rounded-md px-3 py-2 text-sm bg-gray-200 cursor-not-allowed focus:outline-none"
    />
  </div>

  {/* Hotel Name */}
  <div>
    <label className="block text-sm font-medium mb-1 text-left">
      Hotel Name <span className="text-red-500">*</span>
    </label>
    <input
      name="name"
      value={form.name}
      onChange={handleChange}
      className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      placeholder="e.g. Hotel Royal Orchid"
    />
  </div>

  {/* Legal Business Name */}
  <div>
    <label className="block text-sm font-medium mb-1 text-left">
      Legal Business Name
    </label>
    <input
      name="legal_business_name"
      value={form.legal_business_name}
      onChange={handleChange}
      className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      placeholder="If different from hotel name"
    />
  </div>
</div>


              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Hotel Name */}

                {/* Hotel Type */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Hotel Type <span className="text-red-500">*</span>
                  </label>
                  <select
  name="hotel_type"
  value={form.hotel_type}
  onChange={handleChange}
  className="w-full border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
  style={{ textTransform: form.hotel_type ? "uppercase" : "none" }}
>
  <option value="">Select type</option>
  <option value="1 Star">1 Star</option>
  <option value="2 Star">2 Star</option>
  <option value="3 Star">3 Star</option>
  <option value="4 Star">4 Star</option>
  <option value="5 Star">5 Star</option>
</select>

                </div>

                {/* Hotel Category */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Hotel Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    style={{ textTransform: form.category ? "uppercase" : "none" }}
                  >
                    <option value="">Select category</option>
                    <option value="Boutique">Boutique</option>
                    <option value="Resort">Resort</option>
                    <option value="Budget">Budget</option>
                    <option value="Business">Business</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                {/* Type of Property */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Type of Property <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="property_type"
                    value={form.property_type}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    style={{ textTransform: form.property_type ? "uppercase" : "none" }}
                  >
                    <option value="">Select property type</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Guest House">Guest House</option>
                    <option value="Homestay">Homestay</option>
                    <option value="Service Apartment">
                      Service Apartment
                    </option>
                    <option value="Resort">Resort</option>
                    <option value="PG">PG</option>
                  </select>
                </div>

                

                {/* Establishment Year */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Establishment Year
                  </label>
                  <input
                    type="number"
                    name="establishment_year"
                    value={form.establishment_year}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. 2015"
                  />
                </div>

                {/* Type of Registration */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Registration Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="registration_type"
                    value={form.registration_type}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                    style={{ textTransform: form.registration_type ? "uppercase" : "none" }}
                  >
                    <option value="">Select registration type</option>
                    <option value="Propertyship">Propertyship</option>
                    <option value="Partnership farm">Partnership farm</option>
                    <option value="LLP">LLP</option>
                    <option value="Limited Liability Company">
                      Limited Liability Company
                    </option>
                    <option value="Private Limited Company">Private Limited Company</option>
                    <option value="Public Limited Company">Public Limited Company</option>
                    <option value="One person Company">One person Company</option>
                    <option value="Charitable Trust">Charitable Trust</option>
                    <option value="Society">Society</option>
                    <option value="Section & Company">Section & Company</option>
                    <option value="Religious Temple Act">Religious Temple Act</option>
                  </select>
                </div>

                {/* Registration / License Number */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Registration / License Number
                  </label>
                  <input
                    name="registration_number"
                    value={form.registration_number}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="GST / Trade License / Tourism Dept."
                  />
                </div>
              </div>

              {/* Description Short / Long */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Hotel Description (Short)
                  </label>
                  <textarea
                    name="description_short"
                    value={form.description_short}
                    onChange={handleChange}
                    rows={3}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="One line summary for quick view"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Hotel Description (Long)
                  </label>
                  <textarea
                    name="description_long"
                    value={form.description_long}
                    onChange={handleChange}
                    rows={3}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Detailed description, USP, facilities etc."
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Address line 1 */}
<div>
  <label className="block text-sm font-medium mb-1 text-left">
    Address Line 1 <span className="text-red-500">*</span>
  </label>
  <textarea
    name="address_line1"
    value={form.address_line1}
    onChange={handleChange}
    rows={3}
    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Building / Street / Area (Min. 500 characters)"
    minLength={500}
  />
  {form.address_line1.length > 0 && form.address_line1.length < 500 && (
    <p className="text-red-500 text-xs mt-1">
      Minimum 500 characters required. ({500 - form.address_line1.length} remaining)
    </p>
  )}
</div>

{/* Address line 2 */}
<div>
  <label className="block text-sm font-medium mb-1 text-left">
    Address Line 2
  </label>
  <textarea
    name="address_line2"
    value={form.address_line2}
    onChange={handleChange}
    rows={3}
    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Landmark, Block, etc. (Min. 500 characters optional)"
    minLength={500}
  />
  {form.address_line2.length > 0 && form.address_line2.length < 500 && (
    <p className="text-red-500 text-xs mt-1">
      Minimum 500 characters required for full details. ({500 - form.address_line2.length} remaining)
    </p>
  )}
</div>


                {/* City */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. Bhubaneswar"
                  />
                </div>

                {/* State */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. Odisha"
                  />
                </div>

                <div>
  <label className="block text-sm font-medium mb-1 text-left">
    Nearby Landmarks
  </label>
  <input
    name="nearby_landmarks"
    value={form.nearby_landmarks}
    onChange={handleChange}
    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Opposite mall / Near railway station"
  />
</div>

<div>
  <label className="block text-sm font-medium mb-1 text-left">
    Nearby Poilce Station
  </label>
  <input
    name="nearby_poicestations"
    value={form.nearby_poicestations}
    onChange={handleChange}
    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
    placeholder="Khandagiri Police Staion/ Tommando Police Station"
  />
</div>

                {/* PIN */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left ">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="pin_code"
                    value={form.pin_code}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. 751007"
                  />
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. India"
                  />
                </div>

                {/* Latitude */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Latitude
                  </label>
                  <input
                    name="latitude"
                    value={form.latitude}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. 20.2961"
                  />
                </div>

                {/* Longitude */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Longitude
                  </label>
                  <input
                    name="longitude"
                    value={form.longitude}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. 85.8245"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Owner / Primary Contact */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Contact Name As Per Aadhar Card{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    name="contact_name_as_aadhar_card"
                    value={form.contact_name_as_aadhar_card}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. Aditya Patro"
                  />
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Designation
                  </label>
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Owner / Manager"
                  />
                </div>

                {/* MOBILE NUMBER WITH INLINE VERIFY BUTTON */}
<div className="relative">
  <label className="block text-sm font-medium mb-1 text-left">
    Mobile Number <span className="text-red-500">*</span>
  </label>

  <div className="relative">
    <input
      name="mobile_number"
      type="text"
      placeholder="10-digit mobile number"
      value={form.mobile_number}
      onChange={handleChange}
      disabled={isMobileVerified}
      className="w-full border rounded-md px-3 py-2 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      maxLength={10}
    />

    {/* Verify button INSIDE the input field */}
    <button
      disabled={form.mobile_number.length !== 10 || isMobileVerified}
      type="button"
      onClick={() => setShowOtpChoice(true)}
      className={`absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded text-xs text-white 
        ${isMobileVerified ? "bg-green-600" : "bg-blue-600 hover:bg-blue-700"}`}
    >
      {isMobileVerified ? "✓ Verified" : "Verify"}
    </button>
  </div>

      {/* OTP Delivery Method modal */}
      {showOtpChoice && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80">
      <h3 className="text-lg font-semibold mb-4 text-gray-700 text-center">
        Send OTP to {form.mobile_number}
      </h3>

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={() => handleSendOtp("sms")}
      >
        Send via SMS
      </button>

      <button
        className="w-full bg-green-600 text-white rounded-md py-2 mb-2"
        onClick={() => handleSendOtp("whatsapp")}
      >
        Send via WhatsApp
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowOtpChoice(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}



      {/* OTP Input Modal */}
      {showOtpModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80 text-center">
      <h3 className="text-lg font-semibold mb-3">Enter OTP</h3>

      <input
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        maxLength={6}
        className="w-full border rounded-md px-3 py-2 text-center text-lg tracking-widest mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="______"
      />

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={handleVerifyOtp}
      >
        Verify OTP
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowOtpModal(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}

</div>


                {/* Alternate Number */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Alternate Number
                  </label>
                  <input
                    name="alternate_number"
                    value={form.alternate_number}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Optional alternate contact"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Personal Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
    <input
      type="email"
      name="personal_email_address"
      value={form.personal_email_address}
      onChange={handleChange}
      disabled={isEmailVerified}
      className="w-full border rounded-md px-3 py-2 pr-24 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      placeholder="e.g. info@hotel.com"
    />

    {/* Inline Verify Button */}
    <button
      type="button"
      disabled={!form.personal_email_address || isEmailVerified}
      onClick={() => setShowEmailOtpChoice(true)}
      className={`absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded text-xs 
        ${isEmailVerified ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}
    >
      {isEmailVerified ? "✓ Verified" : "Verify"}
    </button>
  </div>
                </div>

                {/* EMAIL OTP SEND CONFIRMATION */}
{showEmailOtpChoice && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80">
      <h3 className="text-lg font-semibold mb-4 text-gray-700 text-center">
        Send OTP to {form.personal_email_address}
      </h3>

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={handleSendEmailOtp}
      >
        Send OTP
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowEmailOtpChoice(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}



{showEmailOtpModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80 text-center">
      <h3 className="text-lg font-semibold mb-3">Enter Email OTP</h3>

      <input
        type="text"
        value={emailOtp}
        onChange={(e) => setEmailOtp(e.target.value)}
        maxLength={6}
        className="w-full border rounded-md px-3 py-2 text-center text-lg tracking-widest mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="______"
      />

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={handleVerifyEmailOtp}
      >
        Verify OTP
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowEmailOtpModal(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}

                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Hotel Communication Mail Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                  <input
                    type="email"
                    name="hotel_communication_email_address"
                    value={form.hotel_communication_email_address}
                    onChange={handleChange}
                    disabled={isHotelEmailVerified}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="e.g. info@hotel.com"
                  />
                  {/* Inline Verify Button */}
    <button
      type="button"
      disabled={!form.hotel_communication_email_address || isHotelEmailVerified}
      onClick={() => setShowHotelEmailOtpChoice(true)}
      className={`absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded text-xs 
        ${isHotelEmailVerified ? "bg-green-600 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}
    >
      {isHotelEmailVerified ? "✓ Verified" : "Verify"}
    </button>
  </div>

                </div>

                {/* EMAIL OTP SEND CONFIRMATION */}
{showHotelEmailOtpChoice && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80">
      <h3 className="text-lg font-semibold mb-4 text-gray-700 text-center">
        Send OTP to {form.hotel_communication_email_address}
      </h3>

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={handleSendHotelEmailOtp}
      >
        Send OTP
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowHotelEmailOtpChoice(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}

{showHotelEmailOtpModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
    <div className="bg-white rounded-lg p-6 shadow-lg w-80 text-center">
      <h3 className="text-lg font-semibold mb-3">Enter Communication Email OTP</h3>

      <input
        type="text"
        value={hotelEmailOtp}
        onChange={(e) => setHotelEmailOtp(e.target.value.replace(/\D/g, ""))}
        maxLength={6}
        className="w-full border rounded-md px-3 py-2 text-center text-lg tracking-widest mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="______"
      />

      <button
        className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
        onClick={handleVerifyHotelEmailOtp}
      >
        Verify OTP
      </button>

      <button
        className="w-full bg-gray-200 text-gray-700 rounded-md py-2"
        onClick={() => setShowHotelEmailOtpModal(false)}
      >
        Cancel
      </button>
    </div>
  </div>
)}


                {/* Aadhar Number */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Aadhar Number
                  </label>
                  <input
                    name="aadhar_number"
                    value={form.aadhar_number}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Aadhar Number"
                  />
                </div>
                
                 {/* Pan Number */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Pan Number
                  </label>
                  <input
                    name="pan_number"
                    value={form.pan_number}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="PAN Number"
                  />
                </div>

                {/* Website */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Website URL 
                  </label>
                  <input
                    name="website_url"
                    value={form.website_url}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="https://example.com"
                  />
                </div>

                {/* Youtube */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Youtube Official ID
                  </label>
                  <input
                    name="youtube_id"
                    value={form.youtube_id}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="https://example.com"
                  />
                </div>

                {/* Instagram */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Instagram ID
                  </label>
                  <input
                    name="instagram_id"
                    value={form.instagram_id}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="https://example.com"
                  />
                </div>

                {/* Instagram */}
                <div>
                  <label className="block text-sm font-medium mb-1 text-left">
                    Facebook ID
                  </label>
                  <input
                    name="facebook_id"
                    value={form.facebook_id}
                    onChange={handleChange}
                    className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Facilities & Amenities</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {/* Left column of checkboxes */}
                <div className="space-y-2">
                <label className="flex items-center gap-2 mb-3 font-semibold">
  <input
    type="checkbox"
    checked={
      form.parking &&
      form.restaurant &&
      form.bar &&
      form.swimming_pool &&
      form.gym &&
      form.conference_hall &&
      form.banquet_hall &&
      form.laundry_service &&
      form.wifi &&
      form.reception_24x7 &&
      form.room_service &&
      form.wheelchair_access &&
      form.cctv
    }
    onChange={(e) => {
      const checked = e.target.checked;
      setForm(prev => ({
        ...prev,
        parking: checked,
        restaurant: checked,
        bar: checked,
        swimming_pool: checked,
        gym: checked,
        conference_hall: checked,
        banquet_hall: checked,
        laundry_service: checked,
        wifi: checked,
        reception_24x7: checked,
        room_service: checked,
        wheelchair_access: checked,
        cctv: checked,
      }));
    }}
  />
  <span>Select All Facilities</span>
</label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="parking" checked={form.parking} onChange={handleCheckbox} />
                    <span>Parking</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="restaurant" checked={form.restaurant} onChange={handleCheckbox} />
                    <span>Restaurant / Café</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="bar" checked={form.bar} onChange={handleCheckbox} />
                    <span>Bar</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="swimming_pool" checked={form.swimming_pool} onChange={handleCheckbox} />
                    <span>Swimming Pool</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="gym" checked={form.gym} onChange={handleCheckbox} />
                    <span>Gym</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="conference_hall" checked={form.conference_hall} onChange={handleCheckbox} />
                    <span>Conference Hall</span>
                  </label>
                </div>

                {/* Right column of checkboxes */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="banquet_hall" checked={form.banquet_hall} onChange={handleCheckbox} />
                    <span>Banquet Hall</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="laundry_service" checked={form.laundry_service} onChange={handleCheckbox} />
                    <span>Laundry Service</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="wifi" checked={form.wifi} onChange={handleCheckbox} />
                    <span>Wi-Fi</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="reception_24x7" checked={form.reception_24x7} onChange={handleCheckbox} />
                    <span>24x7 Reception</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="room_service" checked={form.room_service} onChange={handleCheckbox} />
                    <span>Room Service</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="wheelchair_access" checked={form.wheelchair_access} onChange={handleCheckbox} />
                    <span>Wheelchair Access</span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="checkbox" name="cctv" checked={form.cctv} onChange={handleCheckbox} />
                    <span>CCTV</span>
                  </label>
                </div>
              </div>

              {/* Fire safety: radio yes/no */}
              <div className="mt-6 text-center">
  <div className="text-sm font-semibold mb-2">
    Fire Safety Compliance
  </div>

  <div className="flex items-center justify-center gap-6">
    <label className="flex items-center gap-2">
      <input
        type="radio"
        name="fire_safety"
        checked={form.fire_safety_compliance === true}
        onChange={() => handleFireSafetyRadio(true)}
      />
      <span>Yes</span>
    </label>

    <label className="flex items-center gap-2">
      <input
        type="radio"
        name="fire_safety"
        checked={form.fire_safety_compliance === false}
        onChange={() => handleFireSafetyRadio(false)}
      />
      <span>No</span>
    </label>
  </div>
</div>

            </div>
          )}

         {currentStep === 5 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >
    {roomTypes.map((room, index) => (
      <div
        key={index}
        className="border rounded-lg shadow-sm bg-white"
      >
        {/* --- CARD HEADER --- */}
        <div
          className="flex justify-between items-center px-4 py-3 bg-gray-100 cursor-pointer"
          onClick={() => toggleExpand(index)}
        >
          <h3 className="font-semibold text-gray-800">
            Room Type #{index + 1}
          </h3>

          <div className="flex items-center gap-4">
            {/* Delete Button */}
            {roomTypes.length > 1 && (
              <button
                className="text-red-600 text-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  const updated = [...roomTypes];
                  updated.splice(index, 1);
                  setRoomTypes(updated);

                  const expCopy = [...expanded];
                  expCopy.splice(index, 1);
                  setExpanded(expCopy);
                }}
              >
                ✖ Remove
              </button>
            )}

            {/* Expand/Collapse icon */}
            <span className="text-lg">
              {expanded[index] ? "▾" : "▸"}
            </span>
          </div>
        </div>

        {/* --- CARD BODY (EXPAND/COLLAPSE) --- */}
        {expanded[index] && (
          <div className="p-4 space-y-4 bg-white">

            {/* Room Type & Number of Rooms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Room Type Dropdown */}
              <div>
                <label className="block text-sm font-medium mb-1 text-left">
                  Room Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={room.room_type}
                  onChange={(e) => handleRoomChange(index, "room_type", e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
                  style={{ textTransform: "uppercase" }}
                >
                  <option value="">Select Room Type</option>
                  <option value="DELUXE">Deluxe</option>
                  <option value="SUPER DELUXE">Super Deluxe</option>
                  <option value="STANDARD">Standard</option>
                  <option value="EXECUTIVE">Executive</option>
                  <option value="SUITE">Suite</option>
                  <option value="FAMILY ROOM">Family Room</option>
                  <option value="VILLA">Villa</option>
                  <option value="OTHERS">Others</option>
                </select>
              </div>

              {/* Number of Rooms */}
              <div>
                <label className="block text-sm font-medium mb-1 text-left">
                  Number of Rooms <span className="text-red-500">*</span>
                </label>
                <select
                  value={room.number_of_rooms}
                  onChange={(e) => handleRoomChange(index, "number_of_rooms", e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
                >
                  <option value="">Select</option>
                  {Array.from({ length: 50 }, (_, i) => i + 1).map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Base Price & Max Occupancy */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Base Price */}
              <div>
                <label className="block text-sm font-medium mb-1 text-left">
                  Base Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  value={room.base_price}
                  onChange={(e) => handleRoomChange(index, "base_price", e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  placeholder="e.g. 1500"
                />
              </div>

              {/* Max Occupancy */}
              <div>
                <label className="block text-sm font-medium mb-1 text-left">
                  Maximum Occupancy <span className="text-red-500">*</span>
                </label>
                <select
                  value={room.max_occupancy}
                  onChange={(e) => handleRoomChange(index, "max_occupancy", e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white"
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Amenities */}
            <div>
              <label className="block text-sm font-medium mb-1 text-left">
                Amenities <span className="text-red-500">*</span>
              </label>

              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map(a => (
                  <label key={a} className="flex items-center gap-2 border rounded px-2 py-1 text-sm">
                    <input
                      type="checkbox"
                      checked={room.amenities_selected.includes(a)}
                      onChange={() => toggleAmenity(index, a)}
                    />
                    <span>{a}</span>
                  </label>
                ))}

                <input
                  type="text"
                  value={room.amenities}
                  onChange={(e) => handleRoomChange(index, "amenities", e.target.value)}
                  className="ml-2 border rounded-md px-2 py-1 text-sm"
                  placeholder="Other (comma separated)"
                />
              </div>
            </div>

           {/* Photos Section */}
<div>
  <label className="block text-sm font-medium mb-1 text-left">
    Room Photos <span className="text-red-500">*</span>
  </label>

  {/* Upload Input */}
  <input
    type="file"
    multiple
    accept="image/*"
    onChange={(e) => handleRoomPhotos(index, e.target.files)}
    className="w-full border rounded-md px-3 py-2 text-sm"
  />

  {/* Preview Photos with Remove Button */}
  {room.photos.length > 0 && (
    <div className="flex gap-2 mt-2 flex-wrap">
      {room.photos.map((file, i) => (
        <div key={i} className="relative">
          <img
            src={URL.createObjectURL(file)}
            className="w-20 h-20 rounded object-cover border"
          />

          {/* DELETE BUTTON */}
          <button
            type="button"
            onClick={() => removeRoomPhoto(index, i)}
            className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full px-1"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )}

  
</div>


          </div>
        )}
      </div>
    ))}

    {/* Add Another Room Type Button */}
    <button
      onClick={() => {
        addRoomType();
        setExpanded(prev => [...prev, true]);
      }}
      type="button"
      className="px-4 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700"
    >
      + Add Another Room Type
    </button>
  </div>
)}
{currentStep === 6 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >
    {legalDocs.map((doc, index) => (
      <div
        key={index}
        className="border rounded-lg shadow-sm bg-white"
      >
        {/* HEADER + REMOVE + EXPAND/COLLAPSE */}
        <div
          className="flex justify-between items-center px-4 py-3 bg-gray-100 cursor-pointer"
          onClick={() => toggleLegalExpand(index)}
        >
          <h3 className="font-medium text-gray-800">
            Document #{index + 1}
          </h3>

          <div className="flex items-center gap-4">
            {legalDocs.length > 1 && (
              <button
                className="text-red-600 text-sm"
                onClick={(e) => {
                  e.stopPropagation(); // prevent toggling when clicking remove
                  removeLegalDocument(index);
                }}
              >
                ✖ Remove
              </button>
            )}

            <span className="text-lg select-none">
              {legalExpanded[index] ? "▾" : "▸"}
            </span>
          </div>
        </div>

        {/* BODY (EXPAND/COLLAPSE) */}
        {legalExpanded[index] && (
          <div className="p-4 space-y-4 bg-white">
            {/* DOC TYPE SELECT */}
            <div>
              <label className="block text-sm font-medium mb-1 text-left">
                Document Type <span className="text-red-500">*</span>
              </label>

              <select
                value={doc.doc_type}
                onChange={(e) =>
                  handleLegalDocChange(index, "doc_type", e.target.value)
                }
                className="w-full border rounded-md px-3 py-2 text-sm bg-white"
              >
                <option value="">Select Document Type</option>
                <option value="GST CERTIFICATE">GST Certificate</option>
                <option value="TRADE LICENSE">Trade License</option>
                <option value="FIRE SAFETY CERTIFICATE">Fire Safety Certificate</option>
                <option value="OWNER ID PROOF">Identity Proof of Owner</option>
                <option value="PROPERTY OWNERSHIP/LEASE">Property Ownership / Lease</option>
                <option value="FSSAI LICENSE">FSSAI License</option>
                <option value="PAN CARD">PAN Card</option>
                <option value="LEGAL CERTIFICATE">Legal Certificate (Other)</option>
              </select>
            </div>

            {/* FILE UPLOAD */}
            <div>
              <label className="block text-sm font-medium mb-1 text-left">
                Upload Document <span className="text-red-500">*</span>
              </label>

              <input
                type="file"
                accept="image/*,application/pdf,.doc,.docx"
                className="w-full border rounded-md px-3 py-2 text-sm"
                onChange={(e) => handleLegalFileUpload(index, e.target.files[0])}
              />
            </div>

            <div className="flex items-end">
      <button
        disabled={!doc.file_url}
        onClick={() => verifyDocument(index)}
        className={`w-full py-2 rounded-md text-sm text-white 
          ${doc.file_url ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"}`}
      >
        Verify Document
      </button>
    </div>


            {/* PREVIEW */}
            {legalDocs[index].file_url && (
              <div className="mt-2 flex items-center gap-3 border p-3 rounded bg-gray-50 shadow-sm">
                {/* IMAGE PREVIEW */}
                {["jpg", "jpeg", "png", "webp"].includes(
                  legalDocs[index].file_type?.toLowerCase()
                ) && (
                  <img
                    src={legalDocs[index].file_url}
                    className="w-20 h-20 rounded object-cover border"
                  />
                )}

                {/* PDF PREVIEW */}
                {legalDocs[index].file_type?.toLowerCase() === "pdf" && (
                  <a
                    href={legalDocs[index].file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline text-sm"
                  >
                    📄 {legalDocs[index].file_name}
                  </a>
                )}

                {/* DOC / DOCX PREVIEW */}
                {["doc", "docx"].includes(
                  legalDocs[index].file_type?.toLowerCase()
                ) && (
                  <a
                    href={legalDocs[index].file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline text-sm"
                  >
                    📘 {legalDocs[index].file_name}
                  </a>
                )}

                {/* UNKNOWN FILE */}
                {!["jpg","jpeg","png","webp","pdf","doc","docx"].includes(
                  legalDocs[index].file_type?.toLowerCase()
                ) && (
                  <a
                    href={legalDocs[index].file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline text-sm"
                  >
                    📁 {legalDocs[index].file_name}
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    ))}

    {/* ADD NEW DOCUMENT */}
    <button
      onClick={addLegalDocument}
      className="px-4 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700"
    >
      + Add Another Document
    </button>

    
  </div>
)}

{currentStep === 7 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      {/* Account Holder Name */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Bank Account Holder Name <span className="text-red-500">*</span>
        </label>
        <input
          name="bank_account_holder_name"
          value={form.bank_account_holder_name}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="ACCOUNT HOLDER NAME"
          style={{ textTransform: "uppercase" }}
        />
      </div>

      {/* Bank Name */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Bank Name <span className="text-red-500">*</span>
        </label>
        <input
          name="bank_name"
          value={form.bank_name}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="HDFC BANK / SBI / AXIS"
          style={{ textTransform: "uppercase" }}
        />
      </div>

      {/* Branch */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Branch <span className="text-red-500">*</span>
        </label>
        <input
          name="bank_branch"
          value={form.bank_branch}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="BRANCH NAME"
          style={{ textTransform: "uppercase" }}
        />
      </div>

      {/* Account Number */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Account Number <span className="text-red-500">*</span>
        </label>
        <input
          name="bank_account_number"
          value={form.bank_account_number}
          onChange={(e) =>
            handleChange({
              target: { name: "bank_account_number", value: e.target.value.replace(/\D/g, "") }
            })
          }
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="EX: 123456789012"
        />
      </div>

      {/* IFSC */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          IFSC Code <span className="text-red-500">*</span>
        </label>
        <input
          name="bank_ifsc"
          value={form.bank_ifsc}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="EX: HDFC0001234"
          style={{ textTransform: "uppercase" }}
        />
      </div>

      {/* UPI ID */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          UPI ID (optional)
        </label>
        <input
          name="upi_id"
          value={form.upi_id}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
          placeholder="example@upi"
        />
      </div>

      {/* GST Number */}
     <div className="relative">
  <label className="block text-sm font-medium mb-1 text-left">
    GST Number <span className="text-red-500">*</span>
  </label>

  <input
    name="gst_number"
    value={form.gst_number}
    onChange={(e) => {
      handleChange(e);
      setIsGstVerified(false);
    }}
    disabled={isGstVerified}
    className="w-full border rounded-md px-3 py-2 pr-24 text-sm"
    placeholder="Enter GST Number"
    style={{ textTransform: "uppercase" }}
  />
  
  {/* Inline Verify button SAME AS mobile/email UI */}
  <a
    type="button"
    href="https://services.gst.gov.in/services/searchtp"
    disabled={!form.gst_number || isGstVerified}
    className={`absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded text-xs bg-blue-600 text-white mt-3`
      }
  >
  Verify
  </a>
</div>

    </div>

    {/* Billing Address */}
    <div>
      <label className="block text-sm font-medium mb-1 text-left">
        Billing Address <span className="text-red-500">*</span>
      </label>
      <textarea
        name="billing_address"
        value={form.billing_address}
        onChange={handleChange}
        rows={3}
        className="w-full border rounded-md px-3 py-2 text-sm"
        placeholder="FULL BILLING ADDRESS"
        style={{ textTransform: "uppercase" }}
      />
    </div>
  </div>
)}

{currentStep === 8 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      {/* Check-in Time */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Check-in Time <span className="text-red-500">*</span>
        </label>
        <input
          type="time"
          name="check_in_time"
          value={form.check_in_time}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
      </div>

      {/* Check-out Time */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Check-out Time <span className="text-red-500">*</span>
        </label>
        <input
          type="time"
          name="check_out_time"
          value={form.check_out_time}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm"
        />
      </div>

      {/* Local ID Acceptance */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Local ID Acceptance <span className="text-red-500">*</span>
        </label>

        <select
          name="local_id_acceptance"
          value={form.local_id_acceptance}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm bg-white"
          style={{ textTransform: "uppercase" }}
        >
          <option value="">Select</option>
          <option value="YES">YES</option>
          <option value="NO">NO</option>
        </select>
      </div>

      {/* Pet Policy */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Pet Policy <span className="text-red-500">*</span>
        </label>

        <select
          name="pet_policy"
          value={form.pet_policy}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm bg-white"
          style={{ textTransform: "uppercase" }}
        >
          <option value="">Select</option>
          <option value="ALLOWED">ALLOWED</option>
          <option value="NOT ALLOWED">NOT ALLOWED</option>
        </select>
      </div>

      {/* Smoking Policy */}
      <div>
        <label className="block text-sm font-medium mb-1 text-left">
          Smoking Policy <span className="text-red-500">*</span>
        </label>

        <select
          name="smoking_policy"
          value={form.smoking_policy}
          onChange={handleChange}
          className="w-full border rounded-md px-3 py-2 text-sm bg-white"
          style={{ textTransform: "uppercase" }}
        >
          <option value="">Select</option>
          <option value="SMOKING ALLOWED">SMOKING ALLOWED</option>
          <option value="SMOKING NOT ALLOWED">SMOKING NOT ALLOWED</option>
        </select>
      </div>
    </div>

    {/* Cancellation Policy */}
    <div>
      <label className="block text-sm font-medium mb-1 text-left">
        Cancellation Policy <span className="text-red-500">*</span>
      </label>
      <textarea
        name="cancellation_policy"
        value={form.cancellation_policy}
        onChange={handleChange}
        rows={3}
        className="w-full border rounded-md px-3 py-2 text-sm"
        placeholder="Describe hotel cancellation policy..."
        style={{ textTransform: "uppercase" }}
      />
    </div>

    {/* Visitor Policy */}
    <div>
      <label className="block text-sm font-medium mb-1 text-left">
        Visitor Policy <span className="text-red-500">*</span>
      </label>
      <textarea
        name="visitor_policy"
        value={form.visitor_policy}
        onChange={handleChange}
        rows={3}
        className="w-full border rounded-md px-3 py-2 text-sm"
        placeholder="Describe hotel visitor policy..."
        style={{ textTransform: "uppercase" }}
      />
    </div>
  </div>
)}

{currentStep === 9 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >
    <h2 className="text-lg font-semibold text-gray-800">
      Media Uploads
    </h2>

    {/* HOTEL LOGO UPLOAD */}
    <div className="border p-4 rounded shadow bg-white">
      <label className="block text-sm font-medium mb-1 text-left">
        Hotel Logo <span className="text-red-500">*</span>
      </label>

      <input
        type="file"
        accept="image/*"
        onChange={handleLogoUpload}
        className="w-full border rounded-md px-3 py-2 text-sm"
      />

      {logoPreview && (
        <div className="mt-3">
          <img
            src={logoPreview}
            className="w-28 h-28 object-cover rounded border"
          />
        </div>
      )}
    </div>

    {/* HOTEL PHOTOS MULTIPLE UPLOAD */}
    <div className="border p-4 rounded shadow bg-white">
  <label className="block text-sm font-medium mb-1 text-left">
    Hotel Photos (Exterior, Rooms, Lobby, Dining, Amenities)
  </label>

  {/* Use direct handler (supports event or FileList) */}
  <input
    type="file"
    accept="image/*"
    multiple
    onChange={(e) => handleHotelPhotosUpload(e.target.files)}
    className="w-full border rounded-md px-3 py-2 text-sm"
  />

  {/* Compact preview row (match Step 5 style) */}
  <div className="mt-3">
    <div className="flex gap-2 items-start flex-wrap">
      {hotelPhotosPreview.map((url, i) => (
        <div key={i} className="relative w-20 h-20 rounded overflow-hidden border">
          <img
            src={url}
            alt={`preview-${i}`}
            className="w-full h-full object-cover"
          />

          {/* small overlapping remove button (top-right) */}
          <button
            onClick={() => removeHotelPhoto(i)}
            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow"
            type="button"
            aria-label={`Remove photo ${i+1}`}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  </div>
</div>
    {/* VIDEO URL */}
    <div className="border p-4 rounded shadow bg-white">
      <label className="block text-sm font-medium mb-1 text-left">
        Video URL (YouTube or Drive) <span className="text-red-500">*</span>
      </label>

      <input
        name="video_url"
        value={form.video_url}
        onChange={handleChange}
        placeholder="https://youtube.com/... or https://drive.google.com/..."
        className="w-full border rounded-md px-3 py-2 text-sm"
      />
    </div>
  </div>
)}

{currentStep === 10 && (
  <div
    className="space-y-4 overflow-y-auto"
    style={{ maxHeight: "60vh", paddingRight: "10px" }}
  >
    {/* Terms & Conditions */}

<p className="text-sm text-gray-700 leading-relaxed mb-4">
  By submitting this form, I hereby declare that all the information, documents and media provided are true, accurate and valid to the best of my knowledge. I understand that any incorrect, misleading or fraudulent information may lead to rejection, suspension or permanent removal of my property from the platform. 
I authorize the booking platform to verify the submitted details, documents and media through any internal or external verification process. I also agree that the platform may use the hotel name, address, images, video links, amenities, room details, pricing and policies for listing, marketing or promotional purposes.
By proceeding further, I confirm that I have read and understood all platform policies including commission structure, settlement terms, cancellation terms, data usage and participation rules. I fully accept that compliance with platform guidelines is mandatory for continued listing and service activation.

</p>

<label className="flex items-start gap-3 text-sm text-gray-800">
  <input
    type="checkbox"
    checked={agreement.terms_accepted}
    onChange={handleTermsChange}
    className="h-4 w-4 mt-1"
  />
  <span>
    I accept the Terms & Conditions mentioned above.
  </span>
</label>

    {/* Digital Signature */}
    <div className="border p-4 bg-white rounded shadow">
      <label className="block text-sm font-medium mb-1 text-left">
        Digital Signature (Type Your Name) <span className="text-red-500">*</span>
      </label>
      <input
        name="signature_name"
        value={agreement.signature_name}
        onChange={(e) =>
  setAgreement(prev => ({
    ...prev,
    signature_name: e.target.value
  }))
}

        placeholder="OWNER FULL NAME"
        className="w-full border rounded-md px-3 py-2 text-sm"
        style={{ textTransform: "uppercase" }}
      />
    </div>

    {/* Submission Date */}
    <div className="border p-4 bg-white rounded shadow">
      <label className="text-sm font-medium mb-1 text-left">Submission Date</label>
      <input
        type="date"
        name="submission_date"
        value={agreement.submission_date}
        onChange={(e) =>
  setAgreement(prev => ({
    ...prev,
    submission_date: e.target.value
  }))
}

        className="w-full border rounded-md px-3 py-2 text-sm"
      />
    </div>
  </div>
)}



        </div>

       {/* Action Buttons */}
        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 text-sm md:text-base hover:bg-gray-50"
          >
            Save
          </button>

          <div className="flex gap-3">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((s) => s - 1)}
                className="px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 text-sm md:text-base hover:bg-gray-50"
              >
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              disabled={!isStepValid(currentStep)}
              className={`px-5 py-2 rounded-md text-sm md:text-base font-medium ${nextButtonClass}`}
            >
              {currentStep === 10 ? "Submit" : "Next"}
            </button>

            {/* ================= SUCCESS MODAL ================= */}
{showSuccessModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">
    {/* overlay */}
    <div
      className="absolute inset-0 bg-black bg-opacity-40 transition-opacity"
      onClick={() => setShowSuccessModal(false)}
    />

    {/* modal box */}
    <div className="relative bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-11/12 max-w-md mx-auto transform animate-success-entrance">
      <div className="flex flex-col items-center gap-4">
        {/* Animated checkmark */}
        <div className="w-28 h-28 flex items-center justify-center rounded-full bg-green-50">
          <svg className="w-20 h-20" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="26" cy="26" r="24" stroke="#10B981" strokeWidth="2" className="stroke-emerald-500 opacity-30" />
            <path
              d="M14 27 L22 34 L38 18"
              stroke="#10B981"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="checkmark"
            />
          </svg>
        </div>

        <h3 className="text-xl md:text-2xl font-semibold text-gray-800">Registration Complete</h3>
        <p className="text-sm text-gray-600 text-center">
          Your hotel details have been saved successfully. Our team will verify and activate your listing shortly.
        </p>

        <div className="flex gap-3 mt-2">
          <button
            onClick={() => {
              setShowSuccessModal(false);
            }}
            className="px-4 py-2 rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>

          <button
            onClick={() => {
              setShowSuccessModal(false);
              // optional redirect: replace path as needed
              // window.location.href = "/hotels/list";
            }}
            className="px-4 py-2 rounded-md bg-emerald-500 text-white hover:bg-emerald-600"
          >
            View Listings
          </button>
        </div>
      </div>
    </div>
  </div>
)}

{/* place once inside the JSX return (near other modals) */}
<style>{`
  @keyframes success-entrance {
    0% { transform: translateY(20px) scale(.96); opacity: 0; }
    60% { transform: translateY(-6px) scale(1.02); opacity: 1; }
    100% { transform: translateY(0) scale(1); opacity: 1; }
  }
  .animate-success-entrance { animation: success-entrance 420ms cubic-bezier(.2,.9,.3,1) both; }

  /* checkmark draw animation */
  .checkmark {
    stroke-dasharray: 60;
    stroke-dashoffset: 60;
    animation: check-draw 560ms ease-out 180ms forwards;
  }
  @keyframes check-draw {
    to { stroke-dashoffset: 0; }
  }
`}</style>

           {/* OTP Delivery Method Modal */}
  {showOtpChoice && (
    <div style={modalStyle}>
      <div style={modalBoxStyle}>
        <div className="mb-4 font-medium text-gray-700">
          Send OTP to {form.mobile_number}
        </div>
        <button
          className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
          onClick={() => handleSendOtp("sms")}
        >
          Send via SMS
        </button>
        <button
          className="w-full bg-gray-400 text-white rounded-md py-2 mb-2"
          onClick={() => handleSendOtp("whatsapp")}
        >
          Send via WhatsApp
        </button>
        <button
          className="w-full bg-white border text-gray-800 rounded-md py-2"
          onClick={() => setShowOtpChoice(false)}
        >
          Cancel
        </button>
      </div>
    </div>
  )}

  {/* OTP Entry Modal */}
  {showOtpModal && (
    <div style={modalStyle}>
      <div style={modalBoxStyle}>
        <div className="mb-3 font-medium">Enter OTP</div>
        <input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          maxLength={6}
          className="w-24 border rounded-md px-2 py-1 mb-3 text-center"
        />
        <button
          className="w-full bg-blue-600 text-white rounded-md py-2 mb-2"
          onClick={handleVerifyOtp}
        >
          Verify OTP
        </button>
        <button
          className="w-full bg-white border text-gray-800 rounded-md py-2"
          onClick={() => setShowOtpModal(false)}
        >
          Cancel
        </button>
      </div>
    </div>
  )}


           
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelRegistrationForm;
