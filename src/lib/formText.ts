import type { ReactNode } from 'react';

// The invoice, challan and quotation forms name their fields with the words that are printed on the document, and those
// stay English on the Hindi pages too, because a document is read by the buyer and the officer. The form around it is
// read by the person who fills it in, so there the same words are shown in Hindi. English pages carry none of this.
const HI: Record<string, string> = process.env.NEXT_PUBLIC_LOCALE !== 'hi' ? {} : {
  From: 'भेजने वाला', 'Bill to': 'बिल किसके नाम (Bill to)', 'Bill to (recipient)': 'बिल पाने वाला (Bill to)', 'Customer (bill to)': 'ग्राहक (Bill to)',
  'Ship to': 'डिलीवरी का पता (Ship to)', 'Deliver to': 'डिलीवरी कहाँ (Deliver to)', 'Notify party': 'नोटिफ़ाई पार्टी', Client: 'क्लाइंट', Buyer: 'ख़रीदार', Seller: 'विक्रेता',
  Supplier: 'सप्लायर', 'Supplier / vendor': 'सप्लायर / वेंडर', 'Seller / supplier': 'विक्रेता / सप्लायर', 'Service provider': 'सर्विस देने वाला', Exporter: 'एक्सपोर्टर',
  Consignee: 'माल पाने वाला (Consignee)', 'Shipper / sender': 'माल भेजने वाला (Shipper)', 'Consignee / receiver': 'माल पाने वाला (Consignee)',
  'Importer (if different)': 'इंपोर्टर (अगर अलग हो)', 'Notify party / buyer (if other than consignee)': 'नोटिफ़ाई पार्टी / ख़रीदार (अगर माल पाने वाले से अलग हो)',
  'Invoice no.': 'इनवॉइस नंबर', 'Invoice date': 'इनवॉइस की तारीख', 'Due date': 'देय तिथि', 'PO no.': 'PO नंबर', 'PO date': 'PO की तारीख', 'Delivery by': 'डिलीवरी कब तक',
  "Buyer's order no.": 'ख़रीदार का ऑर्डर नंबर', Reference: 'रेफ़रेंस', 'Quotation ref.': 'कोटेशन रेफ़रेंस', 'Drawing / RFQ ref.': 'ड्रॉइंग / RFQ रेफ़रेंस',
  'Proforma / quote ref.': 'प्रोफ़ॉर्मा / कोटेशन रेफ़रेंस', 'Order / reference': 'ऑर्डर / रेफ़रेंस', 'Shipping bill no.': 'शिपिंग बिल नंबर',
  'Tax ID': 'टैक्स ID', 'Tax ID / IEC': 'टैक्स ID / IEC', 'VAT / tax ID': 'VAT / टैक्स ID',
  Description: 'विवरण', 'Description of goods': 'माल का विवरण', 'Description of goods / services': 'माल / सर्विस का विवरण', 'Item description': 'आइटम का विवरण',
  'Service description': 'सर्विस का विवरण', Service: 'सर्विस', 'Item / specification': 'आइटम / स्पेसिफ़िकेशन', 'Full description of contents': 'सामान का पूरा विवरण',
  Details: 'और जानकारी', 'Specification / drawing no.': 'स्पेसिफ़िकेशन / ड्रॉइंग नंबर', Grade: 'ग्रेड', Origin: 'किस देश का बना (Origin)', 'Country of origin': 'किस देश का बना (Origin)',
  'HS code': 'HS कोड', 'Item code': 'आइटम कोड', 'Part no.': 'पार्ट नंबर',
  Qty: 'मात्रा', Quantity: 'मात्रा', Hours: 'घंटे', Unit: 'यूनिट', Rate: 'रेट', 'Rate / hr': 'रेट / घंटा', Price: 'कीमत', 'Unit price': 'यूनिट की कीमत', 'Unit value': 'यूनिट की वैल्यू',
  'Rate (₹)': 'रेट (₹)', 'Product name': 'प्रोडक्ट का नाम', Date: 'तारीख',
  Delivery: 'डिलीवरी', Warranty: 'वारंटी', 'Valid until': 'कब तक मान्य', 'Payment terms': 'भुगतान की शर्तें', 'Delivery terms': 'डिलीवरी की शर्तें',
  Terms: 'शर्तें', 'Terms & conditions': 'नियम और शर्तें', Declaration: 'घोषणा (Declaration)', Notes: 'नोट', Reason: 'वजह',
  'Authorised signatory': 'अधिकृत हस्ताक्षरकर्ता', 'Approved by': 'मंज़ूरी देने वाला', 'Authorised by': 'अधिकृत करने वाला', 'Signature of shipper': 'माल भेजने वाले के हस्ताक्षर',
  Address: 'पता', State: 'राज्य', Mode: 'माध्यम', Road: 'सड़क', Rail: 'रेल', Air: 'हवाई जहाज़', Ship: 'पानी का जहाज़', 'Vehicle no.': 'गाड़ी नंबर', Print: 'प्रिंट करें',
  'Other charges': 'दूसरे चार्ज', 'Courier / service': 'कूरियर / सर्विस', 'AWB / tracking no.': 'AWB / ट्रैकिंग नंबर', 'Destination country': 'किस देश जाना है',
  'No. of packages': 'पैकेज की संख्या', 'Total gross weight': 'कुल ग्रॉस वज़न', 'Total net weight': 'कुल नेट वज़न',
  'Port of loading (code)': 'लोडिंग पोर्ट (कोड)', 'Port of loading': 'लोडिंग पोर्ट', 'Port of discharge': 'डिस्चार्ज पोर्ट', 'Vessel / flight no.': 'जहाज़ / फ़्लाइट नंबर',
  'IEC (Importer-Exporter Code)': 'IEC (इंपोर्टर-एक्सपोर्टर कोड)', 'Incoterm (Incoterms® 2020)': 'Incoterm (Incoterms® 2020)',
  Month: 'महीना', 'Numbers checked': 'जाँचे गए नंबर',
  Compact: 'कॉम्पैक्ट', Bold: 'बोल्ड', Custom: 'अपना साइज़',
  'GST (CGST + SGST / IGST)': 'GST (CGST + SGST / IGST)', 'Single tax (VAT / sales tax)': 'एक ही टैक्स (VAT / सेल्स टैक्स)', 'No tax': 'टैक्स नहीं',
  'Export under LUT / bond (no IGST)': 'LUT / बॉन्ड पर एक्सपोर्ट (IGST नहीं)', 'Export with IGST paid': 'IGST चुकाकर एक्सपोर्ट',
  // Messages of lib/templates/calc.ts
  'Enter a rate between 0 and 100.': '0 से 100 के बीच रेट लिखें।', 'Enter a description.': 'विवरण लिखें।', 'Enter a quantity (up to 3 decimals).': 'मात्रा लिखें (दशमलव के बाद 3 अंक तक)।',
  'Discount must be 0–100%.': 'डिस्काउंट 0 से 100% के बीच होना चाहिए।', 'Tax rate must be 0–100%.': 'टैक्स रेट 0 से 100% के बीच होना चाहिए।', 'Enter a valid MRP.': 'सही MRP लिखें।',
  'Enter a valid amount.': 'सही रकम लिखें।', 'Enter a valid rate.': 'सही रेट लिखें।', 'Enter the rate as a number, e.g. 83.25.': 'रेट संख्या में लिखें, जैसे 83.25।',
  'Check this GSTIN.': 'यह GSTIN जाँचें।', 'Enter the date.': 'तारीख भरें।', 'Use a valid date.': 'सही तारीख भरें।', 'This is before the document date.': 'यह दस्तावेज़ की तारीख से पहले की है।',
  'Check the email address.': 'ईमेल पता जाँचें।', 'Your GSTIN is missing.': 'आपका GSTIN नहीं भरा है।', 'Select your state.': 'अपना राज्य चुनें।', 'Select the place of supply.': 'सप्लाई की जगह चुनें।',
  'The first two digits of your GSTIN do not match your state code.': 'आपके GSTIN के पहले दो अंक आपके राज्य कोड से मेल नहीं खाते।',
  'An IEC has 10 characters.': 'IEC में 10 अक्षर होते हैं।', 'Add at least one complete line item.': 'कम से कम एक आइटम पूरा भरें।',
  'Some line items have errors and are left out of the totals.': 'कुछ आइटम में गलती है, इसलिए वे टोटल में नहीं जोड़े गए।', 'Check the charges and tax settings.': 'चार्ज और टैक्स की सेटिंग जाँचें।',
};

/** Messages with a field's name inside. The name comes in the middle of an English sentence: "invoice number". */
const PATTERNS: [RegExp, (name: string) => string][] = process.env.NEXT_PUBLIC_LOCALE !== 'hi' ? [] : [
  [/^Enter the (.+) name\.$/, (n) => `${n} का नाम लिखें।`],
  [/^Enter the (.+)\.$/, (n) => `${n} लिखें।`],
  [/^Select the (.+) state so CGST \+ SGST or IGST can be worked out\.$/, (n) => `${n} का राज्य चुनें, ताकि CGST + SGST या IGST का हिसाब हो सके।`],
  [/^The first two digits of the (.+) GSTIN do not match their state code\.$/, (n) => `${n} के GSTIN के पहले दो अंक उनके राज्य कोड से मेल नहीं खाते।`],
];
const BY_NAME = new Map(Object.entries(HI).map(([en, hi]) => [inSentence(en).toLowerCase(), hi]));

/** A field's name as it reads inside an English sentence: "PO no." → "PO number", "Bill to (recipient)" → "buyer". */
export function inSentence(label: string): string {
  return label.replace(/^Bill to.*$/, 'Buyer').replace(/\bno\.$/, 'number').replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
}

/** The words of a form field, in the language of the page. */
export function formText(text: string): string {
  if (process.env.NEXT_PUBLIC_LOCALE !== 'hi') return text;
  if (HI[text]) return HI[text];
  for (const [re, say] of PATTERNS) {
    const m = re.exec(text);
    if (m) return say(BY_NAME.get(m[1].toLowerCase()) ?? m[1]);
  }
  return text;
}
export const formNode = (node: ReactNode): ReactNode => (typeof node === 'string' ? formText(node) : node);
