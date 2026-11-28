# MY LOVE SURPRISE — MASTER PROJECT BLUEPRINT
## แผนพัฒนาเว็บเซอร์ไพรส์แฟน | React + Vite + GitHub + Vercel

> เอกสารนี้เป็นแผนงานหลัก (Master Blueprint) สำหรับพัฒนาเว็บเซอร์ไพรส์แฟน โดยยึด Mockup และข้อกำหนดที่ระบุไว้เป็นมาตรฐาน ครอบคลุม UI/UX, User Flow, Scene, Interactive Chat, คำถาม 3 ข้อ, จดหมายที่ Export เป็นภาพ, เพลง, YouTube, Memories, Animation, การทดสอบ และ Deployment  
>
> **หลักการ:** สร้างเว็บให้มีหน้าตาและพฤติกรรมตาม Spec ไม่ให้ AI ตีความหรือเปลี่ยนแบบเองโดยพลการ

---

## 1. Project Overview

### 1.1 เป้าหมาย
สร้างเว็บแอปแบบ Interactive สำหรับมอบประสบการณ์เซอร์ไพรส์แฟน โดยผู้เข้าชมจะเริ่มจากการเปิดจดหมาย พบ Animation ดอกไม้ จากนั้นเล่น Mini Chat ที่มีตัวเลือกและคำตอบตาม Branch, ตอบคำถาม 3 ข้อ, เขียนข้อความส่วนตัวที่ถูก Render เป็นจดหมายสำหรับ Capture/บันทึกภาพ และเข้าสู่หน้าบทเพลง วิดีโอ และความทรงจำ

### 1.2 เป้าหมายหลัก
- UI สวยตาม Mockup ที่กำหนด โดยใช้ธีม Romantic Minimal / Sakura
- Flow ต่อเนื่อง ไม่สะดุด และไม่เกิด Dead End
- Chat ตอบสนองต่อคำตอบที่เลือก โดยไม่ต้องใช้ API Chatbot
- ทุกเส้นทางใน Mini Chat จบที่ Ending เดียวกัน
- ตอบคำถามครบ 3 ข้อก่อนเดินต่อ
- ผู้ใช้พิมพ์ข้อความได้สูงสุด 300 ตัวอักษร
- Render ข้อความต้นฉบับเป็น Letter Card และ Export PNG
- รองรับ Desktop, Tablet และ Mobile
- ใช้ GitHub เก็บ Source Code และ Vercel Deploy
- เวอร์ชันแรกไม่ต้องใช้ Backend, Database หรือ API ที่มีค่าใช้จ่าย

### 1.3 ขอบเขตเวอร์ชันแรก
**รวม:**
- 8 Scenes
- Envelope animation
- Flower bloom transition
- Scripted branching chat
- Questions 3 ข้อ
- Letter input + PNG export
- Music player UI
- YouTube embed
- Memories page / timeline
- Responsive layout
- GitHub + Vercel deployment

**ไม่รวมในเวอร์ชันแรก (เว้นแต่เพิ่มภายหลัง):**
- Login / Authentication
- Database
- Backend server
- AI Chat API
- ระบบส่งข้อความกลับมายังเจ้าของเว็บโดยอัตโนมัติ
- ระบบ Analytics
- ระบบบันทึกข้อมูลผู้เข้าชมถาวร
- การเก็บคำตอบหรือข้อความส่วนตัวบน Cloud

---

## 2. Design Lock — กฎการออกแบบ

### 2.1 Design Direction
- Theme: Romantic Minimal / Sakura / Soft Dreamy
- Mood: Cute, Intimate, Warm, Gentle, Romantic
- Layout: Mobile-first, responsive
- UI: Minimal, airy, soft, clean
- Surface: Semi-transparent white / soft glass ตามความเหมาะสม
- Background: Pastel gradient, sakura, soft texture, subtle light
- Buttons: Rounded, soft, tactile feedback
- Cards: Soft rounded corners, subtle border, soft shadow
- Animation: Smooth, gentle, no harsh movement
- Navigation: Scene-based; ไม่ใช้ Dashboard sidebar/navbar
- ไม่ออกแบบให้เหมือน Admin Dashboard

### 2.2 Color Palette
| Token | Color | Hex |
|---|---|---|
| Sakura Pink | Pink | `#F8D9EA` |
| Lavender | Lavender | `#E7DDFC` |
| Cream | Cream | `#FFF5ED` |
| Rose | Rose | `#F3A7CC` |
| White | White | `#FFFFFF` |
| Soft Purple | Purple | `#C9B0D9` |
| Text Primary | Plum | `#80536C` |
| Text Secondary | Soft Purple | `#957E9C` |

ใช้สีตาม Palette นี้เป็นหลัก อนุญาตเฉดสีที่ใกล้เคียงเพื่อสร้าง Contrast แต่ห้ามใช้สี Neon หรือสีที่ทำลาย Theme

### 2.3 Typography
- ใช้ Font ภาษาไทยที่อ่านง่ายและรองรับอักษรครบ
- ใช้ Font ภาษาอังกฤษแนว Romantic / handwritten เฉพาะ Headings หรือ Decoration ที่อ่านได้
- ข้อความ Body ต้องอ่านง่าย ไม่ใช้ Script Font กับข้อความยาว
- ตรวจสอบการแสดงผลบนมือถือ
- หลีกเลี่ยงการใช้ฟอนต์ที่โหลดช้าเกินไปหรือพึ่งพาแหล่งที่ไม่เสถียร

### 2.4 Design Rules
1. ห้ามเปลี่ยน Layout จาก Mockup โดยพลการ
2. ห้ามเพิ่ม Sidebar, Dashboard Navbar หรือ Admin UI
3. ห้ามตัดองค์ประกอบหลักที่ระบุใน Spec
4. ห้ามเพิ่ม Features ที่ไม่ได้กำหนดโดยไม่แจ้ง
5. ห้ามใช้ Emoji แทน Illustration หลักทั้งหมด
6. ใช้ภาพประกอบที่เข้ากับ Theme และไม่รบกวนข้อความ
7. UI ต้อง responsive และ Touch-friendly
8. ทุกปุ่มต้องมี Action จริง
9. ทุก Scene ต้องมี Transition ที่กำหนด
10. หาก Mockup ไม่ชัด ให้ถามหรือระบุ Assumption ก่อน ไม่สร้าง Design ใหม่เอง

---

## 3. Technology Stack

### 3.1 Stack หลัก
| Technology | Purpose |
|---|---|
| React | UI และ Components |
| Vite | Development server และ build |
| Tailwind CSS | Styling และ responsive UI |
| Motion (Framer Motion / Motion for React) | Animation, transition, sequence |
| Lucide React | Icons |
| html-to-image | Export Letter component เป็น PNG |
| Git + GitHub | Source code และ version control |
| Vercel | Hosting และ deployment |

> ให้ AI ตรวจสอบ Compatibility และเอกสารของ Library กับเวอร์ชันที่ใช้ก่อนติดตั้ง ไม่ติดตั้ง Library เพิ่มโดยไม่จำเป็น

### 3.2 หลักการ Architecture
- Scene-based application flow
- Component-based architecture
- ข้อมูล Chat/Questions/Memory แยกออกจาก UI
- ใช้ State สำหรับ Scene, Chat, Question progress และ Letter input
- ไม่ใช้ Backend ในเวอร์ชันแรก
- ใช้ Static assets และ configuration files สำหรับ content
- หลีกเลี่ยงการสร้างไฟล์ Component ใหญ่เกินไป
- หลีกเลี่ยง Global state ที่ซับซ้อนโดยไม่จำเป็น
- รองรับการ Reset / Restart flow

---

## 4. Scene Structure & User Journey

### Scene 01 — Welcome / Envelope
**Purpose:** จุดเริ่มต้นของเซอร์ไพรส์

**UI:**
- Pastel/Sakura background
- Envelope อยู่บริเวณกลางหน้าจอ
- Soft glow
- Floating petals / subtle flowers
- Welcome text เช่น “A little surprise for you…”
- Tap/click hint
- Envelope illustration

**Interactions:**
- Hover/tap มี feedback
- เมื่อกด Envelope ให้เล่น Envelope Open animation
- ป้องกันการกดซ้ำระหว่าง transition

**Transition:** Envelope Open → Scene 02

**Acceptance Criteria:**
- Envelope มองเห็นชัด
- กดแล้วเปิดได้
- Animation ไม่สะดุด
- ไม่เกิดการกดซ้ำจน flow เสีย
- Responsive ทั้ง Desktop และ Mobile

---

### Scene 02 — Flower Bloom Transition
**Purpose:** สร้าง transition จากจดหมายสู่ Mini Chat

**Sequence:**
1. ดอกไม้เริ่มปรากฏตรงกลาง
2. ดอกไม้ค่อย ๆ เพิ่มจำนวน
3. สร้างวงกลมหลายชั้น
4. วงกลมขยายออก
5. ดอกไม้กระจายจนเต็มหน้าจอ
6. เล่นช่วง Hold สั้น ๆ
7. ดอกไม้ค่อย ๆ ลด/ยุบ/เลื่อนลงและ Fade
8. Transition เข้าสู่ Scene 03

**Animation Requirements:**
- วางตำแหน่งดอกไม้ด้วยระบบที่ควบคุมได้ ไม่สุ่มจนรก
- ใช้หลาย Layer และขนาดที่หลากหลาย
- ควบคุม Rotation, Scale, Opacity, Position, Delay
- มี easing ที่นุ่มนวล
- ป้องกัน frame drop และ performance issue
- ใช้ reduced-motion preference เมื่อผู้ใช้ตั้งค่าไว้

**Acceptance Criteria:**
- Bloom เริ่มและจบตามลำดับ
- ดอกไม้ขยายครอบคลุมหน้าจอได้
- การยุบและ transition ไม่ทำให้เกิด Flash หรือหน้าว่าง
- เข้า Scene 03 ได้เพียงครั้งเดียว

---

### Scene 03 — Mini Chat
**Purpose:** สร้างบทสนทนาแบบ Interactive ที่มีตัวเลือกและ response แตกต่างกัน

**UI:**
- Chat layout คล้าย Messaging App โดยได้รับแรงบันดาลใจจาก LINE แต่ไม่ใช้ Logo/Assets ที่มีลิขสิทธิ์ของ LINE โดยไม่ได้รับอนุญาต
- Header แบบเรียบง่าย
- Avatar / mascot
- Message bubbles
- Typing indicator
- Choice buttons
- Chat background pastel
- Auto-scroll ไปยังข้อความล่าสุด

**Chat Behavior:**
- ข้อความ Bot แสดงทีละข้อความ
- ใช้ Typing Indicator ก่อนข้อความบางข้อความ
- Choice buttons แสดงเมื่อถึงจังหวะที่กำหนด
- เมื่อเลือกคำตอบ ให้แสดงข้อความของผู้ใช้
- Bot ตอบตาม Choice ID
- Lock choices หลังเลือก
- เลื่อน Chat ไปยังข้อความล่าสุดอย่างนุ่มนวล
- ทุก Branch ต้องไปยังคำถาม/จุดต่อไปที่กำหนด
- ห้ามมี Branch ที่ค้างหรือไปต่อไม่ได้

**Branching Design:**
ใช้ Scripted Branching ไม่ใช้ AI API:
- แต่ละ Choice มี ID
- แต่ละ Choice มี Response ของตัวเอง
- Choice ทุกตัวในคำถามเดียวกันเชื่อมไปยัง Next Question
- หลัง Q3 ทุก Branch เชื่อมไป Unified Ending
- Ending เชื่อม Scene 05

**Acceptance Criteria:**
- ข้อความปรากฏทีละข้อความ
- Choice แต่ละข้อแสดง response ที่ถูกต้อง
- ไม่สามารถเลือกซ้ำได้
- ไม่มีเส้นทาง Dead End
- ทุกเส้นทางไป Ending เดียวกัน
- Chat ไม่ล้นบนมือถือ
- Auto-scroll ทำงาน

---

### Scene 04 — Questions (3 Questions)
**Purpose:** ถามคำถาม 3 ข้อ โดยให้เลือกคำตอบและแสดง response ตามคำตอบ

**Rules:**
- แสดงทีละข้อ
- ต้องตอบก่อนเดินหน้าข้อถัดไป
- เมื่อเลือกคำตอบ ให้แสดงคำตอบที่เลือกใน Chat
- แสดง Bot response ตาม Choice
- Lock ตัวเลือกหลังเลือก
- มี Progress Indicator เช่น 1/3, 2/3, 3/3 (รูปแบบ UI ต้องสอดคล้อง Mockup)
- หลัง Q3 ไป Scene 05
- ไม่อนุญาต Skip

**Draft Questions & Responses:**

#### Q1 — สิ่งที่ทำให้เธอมีความสุขที่สุดคืออะไร?
| Choice | Response |
|---|---|
| A — รอยยิ้มของเรา ♡ | เราจะพยายามทำให้เธอยิ้มได้ทุกวันเลยนะ เพราะรอยยิ้มของเธอเป็นสิ่งที่เราอยากเห็นที่สุด |
| B — ความใส่ใจ | เราจะไม่ลืมใส่ใจเรื่องเล็ก ๆ ของเธอ เพราะบางทีเรื่องเล็ก ๆ ก็มีความหมายมากที่สุดเลย |
| C — ทุกอย่างเลย ♡ | โห คำตอบน่ารักมากเลยนะ งั้นเราจะพยายามทำให้ทุกวันของเราเป็นวันที่ดีด้วยกันนะ |

#### Q2 — ถ้าเราได้ใช้เวลาด้วยกัน เธออยากทำอะไรที่สุด?
| Choice | Response |
|---|---|
| A — ดูหนังด้วยกัน | วันธรรมดาที่มีเธอนั่งข้าง ๆ ก็คงเป็นวันที่เราอยากเก็บไว้ในความทรงจำเลยนะ |
| B — กินของอร่อย | งั้นเราต้องหาอะไรอร่อย ๆ ไปกินด้วยกันอีกเยอะเลยนะ ขอให้มีมื้ออาหารที่เต็มไปด้วยรอยยิ้มเสมอ |
| C — อยู่ด้วยกันเฉย ๆ | แค่ได้อยู่ข้าง ๆ กัน โดยไม่ต้องทำอะไรพิเศษก็เป็นช่วงเวลาที่มีความหมายมากแล้วนะ |

#### Q3 — ถ้าเลือกได้ 1 อย่าง อยากให้เราทำอะไรให้มากที่สุด?
| Choice | Response |
|---|---|
| A — สร้างความทรงจำด้วยกัน | เราอยากมีเรื่องราวดี ๆ กับเธออีกมากมายเลยนะ อยากให้ทุกช่วงเวลาของเรามีความหมาย |
| B — ดูแลกันไปนาน ๆ | เราจะค่อย ๆ ดูแลกันไปนะ ไม่ต้องสมบูรณ์แบบ แค่มีความเข้าใจและมีเราอยู่ข้าง ๆ กันก็พอ |
| C — เติบโตไปด้วยกัน | ไม่ว่าเราจะเติบโตไปแค่ไหน เราอยากให้เรายังเป็นคนที่คอยสนับสนุนกันเสมอ |

#### Unified Ending
ทุก Branch ของ Q3 ต้องจบด้วยข้อความเดียวกัน:

> “ขอบคุณนะที่ตอบทุกคำถามเลย ♡ ยังมีอีกหนึ่งอย่างที่อยากให้เธอทำให้เราหน่อยนะ...”

จากนั้น Transition ไป Scene 05

**Acceptance Criteria:**
- มี 3 คำถามครบ
- มี 3 Choice ต่อข้อ
- Response mapping ถูกต้องทุก Choice
- คำถามไม่ข้าม
- Choice ไม่กดซ้ำ
- Q3 ทุก Branch ไป Ending เดียวกัน
- Ending ไป Scene 05

---

### Scene 05 — Write a Message
**Purpose:** ให้แฟนพิมพ์ข้อความที่อยากบอก

**UI:**
- Prompt: “อยากบอกอะไรเราไหม ? ♡”
- คำอธิบายสั้น ๆ
- Textarea
- Character counter (0/300)
- Clear button (ถ้าต้องการ)
- Submit button
- Background/decoration ตาม Theme

**Functionality:**
- จำกัดข้อความ 300 ตัวอักษร
- Counter update real-time
- ห้ามส่งข้อความว่างหรือ whitespace-only
- ป้องกันการส่งเกิน 300 ตัวอักษร
- ปุ่ม Submit มี loading/disabled state ระหว่าง transition หากจำเป็น
- เก็บข้อความใน state ระหว่าง Scene transition
- เมื่อ Submit สำเร็จ ไป Scene 06

**Acceptance Criteria:**
- พิมพ์ได้
- นับตัวอักษรได้
- จำกัด 300
- ตรวจข้อความว่าง
- Submit ทำงาน
- รองรับภาษาไทย
- Text ไม่สูญหายเมื่อ transition

---

### Scene 06 — Letter Generator
**Purpose:** Render ข้อความที่แฟนพิมพ์เป็นจดหมายที่สวยงาม สามารถ Capture หรือ Save เป็น PNG

**Letter Design:**
- Paper: Cream / soft warm white
- Border: subtle
- Decorative sakura / flowers / ribbon / hearts
- Heading เช่น “ถึงคนพิเศษของเรา ♡”
- Body: ข้อความต้นฉบับที่ผู้ใช้พิมพ์
- Footer / sign-off ตามเนื้อหาที่กำหนด
- จัดพื้นที่ให้เหมาะกับ Screenshot
- ไม่มี UI/controls รบกวนในส่วนที่ต้อง Export

**Rendering:**
- ใช้ HTML/CSS Component เป็น Template
- Render ข้อความตาม input จริง ห้าม AI Rewrite
- Preserve text, punctuation, line breaks (ตามข้อกำหนด)
- ใช้ Font ภาษาไทยที่อ่านได้
- Render แบบ responsive
- ป้องกัน overflow
- ควรจัดการ export size และ resolution

**Export:**
- ใช้ Library เช่น `html-to-image` (ตรวจ compatibility ก่อน)
- Export Letter Component เป็น PNG
- Save image ผ่าน browser
- แสดง success feedback
- หาก Export fail ให้แสดง error message และให้ลองใหม่
- หาก browser/device ไม่รองรับให้แนะนำ screenshot เป็น fallback

**Privacy:**
- ข้อความที่พิมพ์ไม่ส่งไป server ในเวอร์ชันแรก
- ไม่เก็บถาวร
- ไม่ส่งไป API ภายนอก
- ข้อความอยู่ใน browser session/state เท่านั้น

**Acceptance Criteria:**
- Letter render ได้
- ข้อความตรงกับที่พิมพ์
- ภาษาไทยไม่เพี้ยน
- Export PNG ได้
- Letter ไม่ถูกตัด
- Mobile export รองรับ
- ไม่มี UI ที่ไม่ต้องการอยู่ในภาพ
- Export fail มี fallback

---

### Scene 07 — Our Song
**Purpose:** หน้าบทเพลงที่มีความหมาย

**UI:**
- Cassette tape illustration
- Play/Pause control
- Track title / subtitle (content configurable)
- Background sakura/pastel
- Decorative floating elements
- Small note (maximum 300 characters)
- Next button

**Music Requirements:**
- Music source ต้องเป็นไฟล์ที่ผู้ใช้มีสิทธิ์ใช้ หรือ source ที่อนุญาต
- ถ้าใช้ไฟล์ local static asset ให้ใส่ไว้ใน `public/music/` ตามข้อกำหนด
- Play/Pause ต้องทำงานจริง
- แสดง playing state
- Handle audio load error
- ไม่ autoplay โดยไม่มี user gesture เพราะ Browser อาจ block
- ถ้าใช้ YouTube Music/YouTube ให้แยกจาก audio player และใช้ embed ตามสิทธิ์/ข้อจำกัด

**Acceptance Criteria:**
- Play/Pause
- State feedback
- Note แสดงครบ
- Responsive
- Next ไป Scene 08

---

### Scene 08 — Video & Memories
**Purpose:** หน้าวิดีโอ/ความทรงจำและบทสรุป

**Video Popup:**
- YouTube embedded video
- Popup/Modal
- Bouquet illustration
- Close button
- Fade/scale animation
- Responsive
- YouTube ID configurable
- Handle videos that do not permit embedding
- ไม่ autoplay โดยไม่จำเป็น
- ปิด Popup แล้วกลับสู่หน้าที่ถูกต้อง

**Memories:**
- Date we met
- Place we met
- Birthday
- Anniversary (ถ้ามี)
- First impression
- Special moments
- Photos
- Memory timeline
- Personal notes
- Cute card layout
- Configurable content

**Acceptance Criteria:**
- Popup เปิด/ปิดได้
- YouTube embed แสดงได้เมื่อ video อนุญาต
- Handle embed failure
- Memory cards แสดงครบ
- Timeline responsive
- Image ไม่ยืดผิดสัดส่วน
- Final flow ไม่ dead-end
- มีปุ่ม Restart/กลับหน้าหลักตามแบบที่กำหนด

---

## 5. User Flow

```mermaid
flowchart TD
  A[Scene 01: Envelope] --> B[Scene 02: Flower Bloom]
  B --> C[Scene 03: Mini Chat]
  C --> D[Scene 04: Questions 1-3]
  D --> E[Scene 05: Write Message]
  E --> F[Scene 06: Letter / Export PNG]
  F --> G[Scene 07: Our Song]
  G --> H[Scene 08: Video & Memories]
  H --> I[Final / Restart]
```

### Flow Rules
- Scene navigation ต้องเป็นไปตามลำดับที่กำหนด
- Transition ไม่ควรเกิดซ้ำจากการกดซ้ำ
- ทุก Scene ต้องมี state ที่จำเป็น
- Scene ที่มีการตอบหรือ input ต้องรักษาข้อมูลจนจบ flow
- Reset/Restart ต้องล้าง state ที่เกี่ยวข้อง
- ไม่มี Dead End
- หากเกิด Error ต้องแสดงข้อความที่เข้าใจได้

---

## 6. Mini Chat Data Model (แนวทาง)

ให้แยกบทสนทนาออกจาก Component โดยใช้ data structure เช่น:

```js
const chatData = {
  q1: {
    prompt: "สิ่งที่ทำให้เธอมีความสุขที่สุดคืออะไร?",
    choices: [
      {
        id: "q1_a",
        label: "รอยยิ้มของเรา ♡",
        response: "เราจะพยายามทำให้เธอยิ้มได้ทุกวันเลยนะ..."
      },
      {
        id: "q1_b",
        label: "ความใส่ใจ",
        response: "เราจะไม่ลืมใส่ใจเรื่องเล็ก ๆ ของเธอ..."
      },
      {
        id: "q1_c",
        label: "ทุกอย่างเลย ♡",
        response: "โห คำตอบน่ารักมากเลยนะ..."
      }
    ],
    next: "q2"
  }
};
```

> ตัวอย่างนี้เป็นแนวทาง Schema เท่านั้น ให้ AI จัด Data Model ที่เหมาะสมกับโครงการจริง และทำให้ Q1–Q3, response และ unified ending ถูกทดสอบครบ

### Chat State Requirements
- current question
- selected choice per question
- chat messages
- typing state
- progression state
- completed flag
- unified ending state

### Chat Test Cases
| ID | Test | Expected |
|---|---|---|
| MC-01 | Start Chat | Initial message appears |
| MC-02 | Q1-A | Correct response |
| MC-03 | Q1-B | Correct response |
| MC-04 | Q1-C | Correct response |
| MC-05 | Q1 complete | Q2 appears |
| MC-06 | Q2 choices | Correct response per choice |
| MC-07 | Q2 complete | Q3 appears |
| MC-08 | Q3 choices | Correct response per choice |
| MC-09 | Q3 complete | Unified ending |
| MC-10 | Unified ending | Scene 05 |
| MC-11 | Double click | Choice not duplicated |
| MC-12 | Mobile | Layout/scroll works |

---

## 7. Animation Specification

Animation timing values are initial design guidance. Adjust during testing while preserving the intended effect and sequencing.

### 7.1 Envelope
| Animation | Duration / Behavior |
|---|---|
| Floating envelope | Gentle loop, ~3–4 sec |
| Heart pulse | Gentle loop, ~1.5 sec |
| Petals | Slow loop, ~4–8 sec |
| Tap feedback | ~0.2–0.4 sec |
| Envelope open | ~0.8–1.2 sec |

### 7.2 Bloom
| Animation | Duration / Behavior |
|---|---|
| Flower initial appear | ~0.3 sec |
| First bloom | ~0.8 sec |
| Circular expansion | ~2–4 sec |
| Fill screen | ~1–2 sec |
| Hold | Brief pause |
| Flower down/fade | ~1.5–2.5 sec |
| Scene transition | ~0.5–0.8 sec |

### 7.3 Mini Chat
| Animation | Duration / Behavior |
|---|---|
| Message appear | ~0.3–0.6 sec |
| Typing indicator | ~0.8–1.5 sec |
| Choice hover/tap | ~0.2 sec |
| Response | ~0.4–0.7 sec |
| Auto-scroll | Smooth |
| Ending transition | ~0.6–1 sec |

### 7.4 Letter
| Animation | Duration / Behavior |
|---|---|
| Paper reveal | ~0.6–1 sec |
| Text reveal | ~0.4–0.8 sec |
| Bouquet floating | Gentle loop |
| Export | No distracting animation during capture |

### 7.5 General Motion Rules
- Use smooth easing and consistent motion
- Avoid harsh, fast, or excessive motion
- Avoid animation causing layout shift
- Use performance-friendly properties where possible
- Respect `prefers-reduced-motion`
- Ensure animation does not block interaction unnecessarily
- Use mobile performance tests
- Avoid too many simultaneous animated objects

---

## 8. Responsive & Accessibility

### Responsive Targets
- Mobile: ~320px and up
- Tablet: intermediate widths
- Desktop: wide screens

### Requirements
- Mobile-first
- No horizontal overflow
- Touch targets comfortably sized
- Text remains readable
- Buttons accessible
- Keyboard navigation for relevant controls
- Focus states
- Accessible labels for icons
- Dialog focus handling
- Reduced-motion support
- Adequate contrast
- Text area and letter layout fit small screens
- Test on mobile browser, not just desktop emulator

---

## 9. Suggested File Structure

```text
my-love-surprise/
├── public/
│   ├── flowers/
│   ├── images/
│   ├── music/
│   └── favicon.png
├── src/
│   ├── components/
│   │   ├── Envelope.jsx
│   │   ├── FlowerAnimation.jsx
│   │   ├── ChatBubble.jsx
│   │   ├── ChatChoices.jsx
│   │   ├── TypingIndicator.jsx
│   │   ├── QuestionCard.jsx
│   │   ├── LetterCard.jsx
│   │   ├── LetterExporter.jsx
│   │   ├── MusicPlayer.jsx
│   │   ├── YoutubePopup.jsx
│   │   ├── MemoryCard.jsx
│   │   └── SceneTransition.jsx
│   ├── pages/
│   │   ├── WelcomePage.jsx
│   │   ├── BloomPage.jsx
│   │   ├── MiniChatPage.jsx
│   │   ├── QuestionsPage.jsx
│   │   ├── WriteMessagePage.jsx
│   │   ├── LetterPage.jsx
│   │   ├── SongPage.jsx
│   │   └── MemoriesPage.jsx
│   ├── data/
│   │   ├── chat.js
│   │   ├── questions.js
│   │   └── memories.js
│   ├── hooks/
│   ├── utils/
│   │   └── exportLetter.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
└── README.md
```

> AI สามารถปรับโครงสร้างให้เหมาะสมกับ implementation ได้ แต่ต้องรักษาการแยก Components, Scenes, data และ utilities อย่างชัดเจน พร้อมอธิบายการเปลี่ยนแปลง

---

## 10. Phase Development Plan

### Phase 0 — Project Preparation
**Tasks:**
- Review Master Blueprint
- Review mockups
- Lock Design System
- Lock Scene order
- Lock content
- Lock chat branches
- Lock animation sequences
- Confirm tech stack

**Deliverable:** Specification พร้อมใช้สร้างโปรเจกต์

**Gate:** ห้ามเริ่ม coding จน requirement ที่จำเป็นชัดเจน

### Phase 1 — Project Foundation
**Tasks:**
- Create React + Vite
- Configure Tailwind
- Install/configure Motion
- Install Lucide
- Setup components/pages/data structure
- Scene state/navigation
- Initial responsive foundation

**Deliverable:** Project runs successfully

**Gate:**
- Dev server runs
- Build succeeds
- No critical errors

### Phase 2 — Design System
**Tasks:**
- Color tokens
- Typography
- Buttons
- Cards
- Background
- Glass surfaces
- Icons
- Responsive layout
- Decorative elements

**Deliverable:** Shared UI foundation

**Gate:**
- Components match design direction
- Responsive behavior checked

### Phase 3 — Welcome & Bloom
**Tasks:**
- Envelope
- Envelope open
- Flower bloom
- Circular expansion
- Flower down
- Scene transition

**Deliverable:** Scene 01–02 working

**Gate:**
- Complete interaction works
- Animation sequence works
- No duplicate transition

### Phase 4 — Mini Chat & Questions
**Tasks:**
- Chat UI
- Message sequencing
- Typing indicator
- Choice buttons
- Branch mapping
- Unified ending
- Q1–Q3
- Progress state
- Auto-scroll

**Deliverable:** Interactive Chat and 3-question flow

**Gate:**
- Every Branch tested
- No dead end
- Unified ending verified

### Phase 5 — Letter Generator
**Tasks:**
- Input page
- 300-character limit
- Validation
- Letter template
- Exact text rendering
- PNG export
- Mobile export
- Error/fallback

**Deliverable:** Letter and PNG

**Gate:**
- Exact text
- Export success
- Mobile tested

### Phase 6 — Song, Video & Memories
**Tasks:**
- Cassette UI
- Audio player
- Note
- YouTube Popup
- Bouquet
- Memory cards
- Timeline
- Photos
- Final navigation

**Deliverable:** Final scenes working

**Gate:**
- Controls tested
- Embed fallback tested
- Responsive checked

### Phase 7 — QA & Refinement
**Tasks:**
- Functional test
- Branch test
- UI comparison
- Responsive test
- Animation test
- Export test
- Performance review
- Error handling
- Accessibility review

**Deliverable:** QA report and fixes

**Gate:** Critical and major issues resolved

### Phase 8 — GitHub & Vercel
**Tasks:**
- Git repository
- GitHub repository
- Commit history
- Push code
- Connect Vercel
- Build
- Deploy
- Production test

**Deliverable:** Production URL

**Gate:**
- URL works
- All scenes work in production
- Mobile production test completed

---

## 11. Quality Gates

| Phase | Acceptance Criteria |
|---|---|
| Phase 1 | Project runs and builds |
| Phase 2 | Design system consistent |
| Phase 3 | Envelope and Bloom work |
| Phase 4 | Chat branches and questions work |
| Phase 5 | Letter render and PNG export work |
| Phase 6 | Song/video/memories work |
| Phase 7 | Tests pass and critical issues resolved |
| Phase 8 | Production URL works |

**AI must not skip gates.** If a gate fails, fix the current phase before proceeding.

---

## 12. QA Checklist

### Scene / Flow
- [ ] Envelope starts the experience
- [ ] Envelope animation works
- [ ] Bloom starts
- [ ] Flower circle expands
- [ ] Bloom transition finishes
- [ ] Chat opens
- [ ] Q1 works
- [ ] Q2 works
- [ ] Q3 works
- [ ] Unified ending works
- [ ] Message input opens
- [ ] Letter renders
- [ ] PNG export works
- [ ] Song page opens
- [ ] Music play/pause works
- [ ] Video popup opens
- [ ] Video popup closes
- [ ] Memories display
- [ ] Restart works

### Chat
- [ ] Messages appear in sequence
- [ ] Typing indicator timing works
- [ ] Q1 A response correct
- [ ] Q1 B response correct
- [ ] Q1 C response correct
- [ ] Q2 A response correct
- [ ] Q2 B response correct
- [ ] Q2 C response correct
- [ ] Q3 A response correct
- [ ] Q3 B response correct
- [ ] Q3 C response correct
- [ ] Responses do not duplicate
- [ ] Choices lock after selection
- [ ] Every branch ends at unified ending
- [ ] Auto-scroll works
- [ ] No dead end

### Letter
- [ ] Text input works
- [ ] Counter works
- [ ] 300-character limit enforced
- [ ] Empty message blocked
- [ ] Thai text renders correctly
- [ ] Line breaks preserved as expected
- [ ] Letter card displays
- [ ] Export PNG succeeds
- [ ] Exported text is exact
- [ ] Image is not cropped
- [ ] Mobile export tested
- [ ] Error fallback works

### Music / Video
- [ ] Music plays
- [ ] Music pauses
- [ ] Playing state updates
- [ ] Audio error handled
- [ ] YouTube embed works when permitted
- [ ] Embed restrictions handled
- [ ] Popup closes
- [ ] Responsive layout

### UI / Mobile
- [ ] No horizontal overflow
- [ ] No clipped text
- [ ] Buttons are touch-friendly
- [ ] Background and assets fit
- [ ] Animation performance acceptable
- [ ] Reduced-motion behavior
- [ ] Desktop test
- [ ] Mobile browser test

---

## 13. GitHub & Vercel Deployment

### GitHub
1. Create GitHub account if needed.
2. Create repository for the project.
3. Choose Private if the source code should not be public.
4. Initialize Git in the project.
5. Commit project files.
6. Push to GitHub.
7. Avoid committing secrets, credentials, or unnecessary personal data.

### Vercel
1. Sign in to Vercel.
2. Connect GitHub.
3. Import the project repository.
4. Confirm framework/build settings (Vite).
5. Deploy.
6. Test the generated URL.
7. Future pushes to the configured branch trigger deployment.

### Deployment Acceptance
- [ ] Production URL loads
- [ ] No missing assets
- [ ] Scene transitions work
- [ ] Chat works
- [ ] Letter export works
- [ ] Music controls work
- [ ] Video popup works (subject to YouTube restrictions)
- [ ] Memories work
- [ ] Mobile test on production
- [ ] No critical console/build errors

---

## 14. AI Development Rules (Master Prompt)

Use these rules in all coding phases:

1. Follow the provided Mockup and Project Specification strictly.
2. Do not redesign the UI independently.
3. Do not remove requested features.
4. Do not add unnecessary features.
5. Do not skip development phases.
6. Do not claim a feature is complete unless it is implemented and tested.
7. Before modifying existing files, inspect the current project structure and code.
8. Do not replace working code unnecessarily.
9. Maintain the Design System and visual consistency.
10. Every button must have a functional action.
11. Every navigation transition must work.
12. Every Mini Chat choice must have its own response.
13. Every Chat branch must lead to the same unified ending.
14. The three questions must be answered before proceeding.
15. The final letter must contain the exact text entered by the user.
16. The letter must be exportable as a PNG.
17. All scenes must be responsive on mobile and desktop.
18. Use the specified technology stack unless a change is necessary and explained.
19. After completing each phase, provide a summary of implemented features, files changed, tests performed, and remaining issues.
20. Do not begin the next phase until the current phase passes acceptance criteria.
21. If a requirement is unclear, identify it before implementing rather than inventing a new design or behavior.
22. Inspect the project and existing code before making changes.
23. Keep code maintainable, component-based, and documented where helpful.
24. Handle loading, empty, error, and interaction states.
25. Avoid exposing private messages or personal content to third-party APIs.
26. Respect browser autoplay restrictions and reduced-motion preferences.
27. Do not use assets or music without appropriate rights.
28. After each phase, provide exact commands needed to run or test the project when relevant.

### Phase Report Format
After every phase, report:

- **Phase:** Number and name
- **Implemented:** Features completed
- **Files changed:** List
- **Tests:** Tests performed and results
- **Acceptance criteria:** Passed / Failed
- **Issues:** Remaining bugs or limitations
- **Next phase:** Only if the current phase passed

---

## 15. Prompt Set Structure

Do not use one giant prompt to build everything at once. Use a sequence of prompts.

### Prompt A — Master Specification
Attach or provide this Blueprint. Ask the AI to:
- Read and analyze the full specification
- Summarize the requirements
- Identify ambiguity or conflicts
- Propose implementation architecture
- Create a phase checklist
- Do not begin implementation until planning is approved

### Prompt B — Phase Implementation
For each phase:
- Identify current phase
- Reference relevant specification sections
- Inspect current code
- Implement only this phase
- Do not alter unrelated completed phases
- Run relevant tests
- Report results
- Stop at phase gate

### Prompt C — Visual Refinement
- Compare the implemented page to the supplied mockup
- Inspect screenshot and dimensions
- Identify differences in spacing, scale, color, typography, positioning and decoration
- Fix the differences
- Preserve working functionality
- Do not redesign

### Prompt D — QA
- Execute the QA checklist
- Test all branches and paths
- Test mobile and desktop
- Report actual results
- Fix issues
- Do not claim untested results

### Prompt E — Deployment
- Review repository
- Ensure build works
- Ensure no secrets committed
- Deploy through GitHub/Vercel
- Test production URL
- Report deployment results

---

## 16. Visual Fidelity Workflow

No prompt can guarantee pixel-perfect fidelity in every environment. Use iterative screenshot comparison.

1. Provide one reference mockup per scene when possible.
2. Specify the viewport dimensions for the reference.
3. Ask the AI to analyze layout, hierarchy, spacing, sizes and color.
4. Implement the scene.
5. Capture a screenshot at the same viewport size.
6. Compare reference and implementation.
7. Fix discrepancies in priority order:
   - Layout / composition
   - Component sizes and positions
   - Typography
   - Colors
   - Spacing
   - Decorative details
   - Animation
8. Retest functionality after visual changes.
9. Approve the scene before proceeding.

### Recommended Scene Approval
- [ ] Visual review complete
- [ ] Functional review complete
- [ ] Mobile review complete
- [ ] Scene approved

---

## 17. Content Configuration

Keep editable content in data files rather than hardcoding it into UI components wherever practical.

Suggested configuration:
- Envelope welcome text
- Chat greeting
- Questions and options
- Response messages
- Unified ending
- Letter title / sign-off
- Song title
- Song note
- Music source
- YouTube video ID
- Memories dates
- Memories descriptions
- Image paths

This makes it easier to update personal content without rewriting the entire application.

---

## 18. Privacy, Rights & Technical Notes

- Version 1 should not store personal messages on a server.
- Avoid collecting visitor information.
- Do not include credentials in source code.
- Use images and audio that are owned, licensed, or permitted for use.
- YouTube embeds may be disabled by the video owner.
- Browser autoplay restrictions may prevent audio from starting without a user action.
- PNG export may behave differently across devices/browser versions; test on target mobile device.
- Avoid storing personal content in analytics or external APIs.
- Consider the site URL and repository privacy separately: a private GitHub repository does not automatically make a Vercel website private.

---

## 19. Final Completion Checklist

### Before Coding
- [ ] Mockups collected and separated by Scene
- [ ] Master Blueprint approved
- [ ] Design System locked
- [ ] User Flow locked
- [ ] Chat Script locked
- [ ] Questions locked
- [ ] Letter design locked
- [ ] Song content/source selected
- [ ] YouTube video selected
- [ ] Memories content prepared
- [ ] Tech stack approved

### Before Deploy
- [ ] All Scenes completed
- [ ] All interactions work
- [ ] All Chat branches tested
- [ ] Questions cannot be skipped
- [ ] Letter PNG export tested
- [ ] Music tested
- [ ] YouTube popup tested
- [ ] Memories tested
- [ ] Responsive tested
- [ ] Animation tested
- [ ] Reduced-motion considered
- [ ] Build successful
- [ ] GitHub updated

### After Deploy
- [ ] Production URL tested
- [ ] Mobile production test
- [ ] No missing images
- [ ] No critical errors
- [ ] Flow completed from beginning to end
- [ ] Final letter capture/export tested

---

## 20. Recommended Start

Start with **Phase 0 — Project Preparation**.

Do not immediately ask an AI coding agent to generate the whole website. First provide this Master Blueprint and the separate mockup images. Ask it to create a detailed implementation plan, map each mockup to components and scenes, confirm the flow, and identify any missing requirements.

Then implement one Phase at a time and approve each quality gate.

**Project goal:** A personal, romantic, interactive experience that feels intentional from the opening envelope to the final memory—not just a collection of pretty screens.
