// Static business profile displayed on the public landing page.
// Edit these values directly in code instead of configuring via admin Settings.
export const STATIC_BUSINESS_INFO = {
  businessName: "RentSphere Event Rentals",
  phone: "+91 98765 43210",
  email: "admin@rentsphere.com",
  openingHours: "Mon-Sat: 9:00 AM - 8:00 PM, Sun: 10:00 AM - 4:00 PM",
  address: {
    street: "123 Event Plaza, Avinashi Road",
    city: "Coimbatore",
    state: "Tamil Nadu",
    pincode: "641001",
    country: "India",
  },
  rentalPolicies: {
    termsAndConditions:
      "Equipment is inspected before dispatch and must be returned in good working condition.",
    cancellationPolicy:
      "Cancellations made 48 hours prior to the event are eligible for a full refund of deposit.",
    damagePolicy:
      "Any damage or loss to the equipment will be deducted from the refundable security deposit.",
  },
};

export default STATIC_BUSINESS_INFO;
