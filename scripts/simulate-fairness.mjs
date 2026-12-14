import assert from "node:assert/strict";

const SAMPLE_SIZE = 100_000;
function sampleBuckets(bucketCount) {
  const counts = Array.from({ length: bucketCount }, () => 0);
  for (let i = 0; i < SAMPLE_SIZE; i += 1) {
    const bucket = Math.floor(Math.random() * bucketCount);
    counts[bucket] += 1;
  }
  return counts;
}
function assertUniform(counts, label) {
  const expected = SAMPLE_SIZE / counts.length;
  const sigma = Math.sqrt(SAMPLE_SIZE * (1 / counts.length) * (1 - 1 / counts.length));
  const limit = 6 * sigma + 2;
  for (const [index, count] of counts.entries()) {
    assert.ok(
      Math.abs(count - expected) <= limit,
      `${label} bucket ${index}: ${count}; expected about ${expected.toFixed(1)} ± ${limit.toFixed(1)}`
    );
  }
  return { label, min: Math.min(...counts), max: Math.max(...counts), expected: Math.round(expected) };
}

const results = [
  assertUniform(sampleBuckets(2), "বল সংঘর্ষের বাম/ডান দিক"),
  assertUniform(sampleBuckets(4), "কার্ডের চিহ্ন মিশ্রণ"),
  assertUniform(sampleBuckets(9), "বল লক্ষ্য বাক্সের নমুনা"),
];

console.log(`নিরপেক্ষতা যাচাই: ${SAMPLE_SIZE.toLocaleString("en-US")} নমুনা প্রতি সেটে`);
for (const row of results) {
  console.log(`PASS · ${row.label} · গড় প্রত্যাশা ${row.expected} · পর্যবেক্ষিত সীমা ${row.min}–${row.max}`);
}
console.log("এই পরীক্ষা শুধু সমান-সম্ভাবনার র‍্যান্ডম নমুনা যাচাই করে; কোনো পেআউট, RTP, বাজি বা আর্থিক মেকানিক নেই।");
