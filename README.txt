OFFERS ONLINE — CHECKOUT ADDRESS BOOK UPDATE

এই আপডেটে PVC Card Checkout-এর সঙ্গে Customer Dashboard-এর Saved Address Book যুক্ত করা হয়েছে।

যা বদলেছে:
1. Checkout খুললে customer_addresses থেকে Default Address আগে নির্বাচন হবে। Default না থাকলে প্রথম saved address নির্বাচন হবে।
2. Saved Address dropdown থেকে অন্য ঠিকানা বেছে নেওয়া যাবে।
3. কোনো address না থাকলে নতুন ঠিকানা যোগ করার form খুলবে। Checkout থেকেই নতুন address save করে ব্যবহার করা যাবে।
4. নাম ও মোবাইল নম্বর নির্বাচিত address থেকে auto-fill হবে।
5. অর্ডারের details JSON-এ shipping_address snapshot সংরক্ষণ হবে, যাতে পরবর্তীতে customer address book বদলালেও পুরনো order-এর delivery address অক্ষত থাকে।

ইনস্টল:
- ZIP থেকে card-order.html, card-order.css, card-order.js আপনার GitHub Pages website-এর মূল folder-এ extract করে পুরনো ফাইল replace করুন।
- config.js অপরিবর্তিত রাখুন।
- SQL আবার চালাতে হবে না; Customer Dashboard-এর customer_addresses table ব্যবহার করা হচ্ছে।
- card-order.html-এর JS cache version v4 করা আছে।

গুরুত্বপূর্ণ:
- এটি বর্তমান PVC Card checkout-এ যুক্ত হয়েছে। অন্য product checkout তৈরি হলে একই Address Book reuse করা যাবে।
- Order submit করার আগে একটি delivery address নির্বাচন করা বাধ্যতামূলক।
- Price এখনো আগের demo price-ই আছে।
