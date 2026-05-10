import type { LocationPayload } from '../types/domain';

interface BuildPromptInput {
  imageUrls: string[];
  location: LocationPayload | null;
}

export const buildGeminiThaiCaptionPrompt = ({ imageUrls, location }: BuildPromptInput): string => {
  const locationContext = location
    ? `ชื่อสถานที่: ${location.title ?? '-'}\nที่อยู่: ${location.address ?? '-'}\nพิกัด: ${location.latitude}, ${location.longitude}`
    : 'ไม่มีข้อมูลสถานที่';

  return `คุณคือ copywriter ภาษาไทยระดับมืออาชีพที่เขียนโพสต์ Facebook สายท่องเที่ยว/คาเฟ่

บริบท:
- จำนวนรูป: ${imageUrls.length}
- รูปภาพ URL:
${imageUrls.map((url, i) => `${i + 1}. ${url}`).join('\n')}
- ข้อมูลสถานที่:
${locationContext}

เป้าหมายการเขียน:
1) โทนภาษาธรรมชาติ เป็นกันเอง อ่านแล้วรู้สึกอยากไป
2) มีอารมณ์และ storytelling เล็กน้อย
3) ลงท้ายด้วย CTA ชวนคอมเมนต์/เซฟ/แชร์
4) สร้าง hashtag ที่เกี่ยวข้อง 6-12 อัน
5) หลีกเลี่ยงข้อมูลที่แต่งเกินจริง

กฎการตอบ:
- ตอบเป็น JSON เท่านั้น ห้ามมี markdown ห้ามมีข้อความอื่นนอก JSON
- ใช้ schema นี้เท่านั้น:
{
  "title": "string",
  "caption": "string",
  "hashtags": ["string"]
}
- title สั้น กระชับ ไม่เกิน 80 ตัวอักษร
- caption ประมาณ 4-8 ประโยค
- hashtags ทุกตัวต้องขึ้นต้นด้วย #
`;
};
