export interface SongTrack {
  id: string;
  title: string;
  artist: string;
  durationSeconds: number;
  note: string;
  audioSrc?: string;
  melodyPreset: 'sakura-waltz' | 'starlight-lullaby' | 'warm-promise';
}

export interface CouplePhotoItem {
  id: string;
  imageUrl: string;
  title: string;
  message: string;
  dateLabel: string;
}

export interface ChatChoiceOption {
  id: string;
  label: string;
  reply: string;
}

export interface ChatStepItem {
  id: string;
  prompt: string;
  time: string;
  choices: [ChatChoiceOption, ChatChoiceOption, ChatChoiceOption];
}

export interface MemoryItem {
  id: string;
  icon: 'calendar' | 'map-pin' | 'cake' | 'star' | 'infinity';
  title: string;
  value: string;
  detail: string;
}

export interface GameRewardItem {
  id: string;
  icon: 'kiss' | 'cheek' | 'hug' | 'gift' | 'heart';
  title: string;
  description: string;
}

export interface SurpriseConfig {
  brandLabel: string;
  intro: {
    heading: string;
    prompt: string;
    sealText: string;
  };
  songSection: {
    heading: string;
    subtitle: string;
    cassetteTitle: string;
    cassetteArtist: string;
    youtubeUrlOrId: string;
    videoTitle: string;
    note: string;
    openVideoLabel: string;
    nextButtonLabel: string;
    tracks: SongTrack[];
  };
  specialMomentModal: {
    title: string;
    bouquetTag: string;
    closeLabel: string;
    nextLabel: string;
    photos: CouplePhotoItem[];
  };
  chatSection: {
    heading: string;
    subtitle: string;
    partnerName: string;
    partnerStatus: string;
    openingMessage: string;
    endingMessage: string;
    autoRedirectSeconds: number;
    nextButtonLabel: string;
    steps: ChatStepItem[];
  };
  memoriesSection: {
    heading: string;
    subtitle: string;
    homeButtonLabel: string;
    playGameLabel: string;
    polaroidCaption: string;
    couplePhotoUrl?: string;
    couplePhotoAlt: string;
    cards: MemoryItem[];
  };
  gameSection: {
    heading: string;
    subtitle: string;
    instruction: string;
    rewardHeading: string;
    rewardSubtitle: string;
    replayButtonLabel: string;
    homeButtonLabel: string;
    rewards: GameRewardItem[];
  };
}

/**
 * ✏️ ค่าเริ่มต้นของเว็บเซอร์ไพรส์ (สามารถแก้ไขทั้งหมดผ่านระบบหลังบ้านได้เลยค่ะ)
 */
export const SURPRISE_CONFIG: SurpriseConfig = {
  brandLabel: 'For You ♡',
  intro: {
    heading: 'A little surprise...',
    prompt: 'กดที่ซองจดหมายนี้นะ ♡',
    sealText: 'เปิดซองจดหมายเซอร์ไพรส์',
  },
  songSection: {
    heading: 'Our Song ♡',
    subtitle: '... เพราะเธอคือเพลงที่ดีที่สุดของฉัน ...',
    cassetteTitle: 'เพลงรักของเรา (Our Melody)',
    cassetteArtist: 'Side A · For My Special One',
    youtubeUrlOrId: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g',
    videoTitle: 'Official MV | เพลงรักของเรา ♡',
    note: 'ขอบคุณที่อยู่ด้วยกันในทุกๆ วันนะ ไม่ว่าเวลาจะผ่านไปนานแค่ไหน เธอจะเป็นคนเดียวที่ฉันอยากจับมือเดินไปด้วยกันในทุกๆ ฤดูเลย ♡',
    openVideoLabel: 'เปิดดูความทรงจำพิเศษ',
    nextButtonLabel: 'ถัดไป →',
    tracks: [
      {
        id: 'track-1',
        title: 'เพลงรักของเรา (Our Melody)',
        artist: 'For My Special One',
        durationSeconds: 225,
        note: 'ขอบคุณที่อยู่ด้วยกันในทุกๆ วันนะ ♡',
        melodyPreset: 'sakura-waltz',
      },
      {
        id: 'track-2',
        title: 'ใต้แสงดาวคืนนั้น (Starlight Promise)',
        artist: 'Acoustic Music Box',
        durationSeconds: 198,
        note: 'ทุกครั้งที่ได้ยินเพลงนี้ ภาพรอยยิ้มของเธอก็ลอยขึ้นมาทันทีเลย ♡',
        melodyPreset: 'starlight-lullaby',
      },
    ],
  },
  specialMomentModal: {
    title: 'ความทรงจำพิเศษของเรา ♡',
    bouquetTag: 'For You ♡',
    closeLabel: 'ปิด',
    nextLabel: 'ไปหน้าแชท →',
    photos: [
      {
        id: 'photo-1',
        imageUrl: '',
        title: 'วันแรกที่เรานั่งมองพระอาทิตย์ตกด้วยกัน',
        message: 'จำได้ไหมวันนั้นลมเย็นมาก แต่แค่นั่งข้างๆ เธอ กลับรู้สึกอบอุ่นที่สุดในโลกเลย ♡',
        dateLabel: '14 ก.พ. 2566',
      },
      {
        id: 'photo-2',
        imageUrl: '',
        title: 'ทริปเล็กๆ กับรอยยิ้มของเธอ',
        message: 'ไม่ว่าจะไปที่ไหน ถ้ามีเธอไปด้วยกัน ทุกที่ก็กลายเป็นสถานที่โปรดของฉันหมดเลยนะ',
        dateLabel: '25 ธ.ค. 2566',
      },
    ],
  },
  chatSection: {
    heading: 'Our Little Chat ♡',
    subtitle: '... ลองเลือกคำตอบที่ตรงใจเธอดูนะ ♡ ...',
    partnerName: 'คนพิเศษของฉัน ♡',
    partnerStatus: 'ออนไลน์อยู่เสมอเพื่อเธอ',
    openingMessage: 'ตัวเองงง มีคำถามเล็กๆ อยากถามเธอหน่อยนะ กดเลือกคำตอบได้เลย ♡',
    endingMessage: 'ขอบคุณนะที่ตอบทุกคำถามเลย ♡ เตรียมตัวไปดูความทรงจำของเราด้วยกันนะ...',
    autoRedirectSeconds: 5,
    nextButtonLabel: 'ไปหน้าความทรงจำ →',
    steps: [
      {
        id: 'step-1',
        prompt: 'สิ่งที่ทำให้เธอมีความสุขที่สุดเวลาอยู่ด้วยกันคืออะไร?',
        time: '20:10',
        choices: [
          {
            id: 's1-c1',
            label: 'รอยยิ้มของเธอ ♡',
            reply: 'งั้นเราจะยิ้มให้เธอเห็นทุกวันเลยนะ เพราะรอยยิ้มของเธอก็เป็นความสุขของเราเหมือนกัน ♡',
          },
          {
            id: 's1-c2',
            label: 'ความใส่ใจเล็กๆ น้อยๆ',
            reply: 'เราจะไม่ลืมใส่ใจเรื่องเล็กๆ ของเธอเลย เพราะบางทีสิ่งเล็กๆ ก็มีความหมายที่สุดเลยนะ',
          },
          {
            id: 's1-c3',
            label: 'ทุกอย่างเลยที่เป็นเธอ ♡',
            reply: 'โห คำตอบน่ารักมากเลยนะ งั้นเราจะพยายามทำให้ทุกวันของเราเป็นวันที่ดีที่สุดเลย',
          },
        ],
      },
      {
        id: 'step-2',
        prompt: 'ถ้าวันหยุดนี้เราได้ใช้เวลาด้วยกัน เธออยากทำอะไรที่สุด?',
        time: '20:12',
        choices: [
          {
            id: 's2-c1',
            label: 'ดูหนังด้วยกัน',
            reply: 'แค่วันธรรมดาที่มีเธอนั่งข้างๆ ดูหนังด้วยกัน ก็เป็นวันที่เราอยากเก็บไว้ในความทรงจำเลยนะ',
          },
          {
            id: 's2-c2',
            label: 'ไปกินของอร่อยๆ',
            reply: 'งั้นเราต้องหาร้านอร่อยๆ ไปกินด้วยกันอีกเยอะเลยนะ ขอให้มีมื้ออาหารที่เต็มไปด้วยรอยยิ้มเสมอ',
          },
          {
            id: 's2-c3',
            label: 'อยู่ด้วยกันเฉยๆ ก็พอ',
            reply: 'แค่ได้อยู่ข้างๆ กัน โดยไม่ต้องทำอะไรพิเศษ ก็เป็นช่วงเวลาที่มีความหมายมากแล้วนะ ♡',
          },
        ],
      },
      {
        id: 'step-3',
        prompt: 'สุดท้ายแล้ว... อยากให้เราสองคนทำอะไรด้วยกันไปนานๆ?',
        time: '20:14',
        choices: [
          {
            id: 's3-c1',
            label: 'สร้างความทรงจำด้วยกัน',
            reply: 'เราอยากมีเรื่องราวดีๆ กับเธออีกมากมายเลยนะ อยากให้ทุกช่วงเวลาของเรามีความหมาย ♡',
          },
          {
            id: 's3-c2',
            label: 'ดูแลกันไปนานๆ',
            reply: 'เราจะค่อยๆ ดูแลกันไปนะ ไม่ต้องสมบูรณ์แบบ แค่มีความเข้าใจและมีเราอยู่ข้างๆ กันก็พอ',
          },
          {
            id: 's3-c3',
            label: 'เติบโตไปด้วยกัน',
            reply: 'ไม่ว่าเราจะเติบโตไปแค่ไหน เราอยากให้เรายังเป็นคนที่คอยสนับสนุนและจับมือกันไว้เสมอเลยนะ',
          },
        ],
      },
    ],
  },
  memoriesSection: {
    heading: 'Our Memories ♡',
    subtitle: '“ ขอบคุณที่อยู่ด้วยกันในทุกช่วงเวลานะ ♡ ”',
    homeButtonLabel: 'กลับหน้าแรก',
    playGameLabel: 'เล่นเกมลุ้นรางวัลพิเศษ →',
    polaroidCaption: 'Together Always ♡',
    couplePhotoUrl: '',
    couplePhotoAlt: 'ภาพความทรงจำของเราสองคนริมทะเลตอนพระอาทิตย์ตก',
    cards: [
      {
        id: 'met-date',
        icon: 'calendar',
        title: 'วันที่เราเริ่มรู้จักกัน',
        value: '14 กุมภาพันธ์ 2566',
        detail: 'วันแรกที่หัวใจเริ่มเต้นแรงไม่เหมือนเดิม',
      },
      {
        id: 'met-place',
        icon: 'map-pin',
        title: 'สถานที่แรกพบ',
        value: 'ร้านกาแฟยามบ่าย',
        detail: 'กลิ่นกาแฟอ่อนๆ กับรอยยิ้มแรกของเธอ',
      },
      {
        id: 'birthday',
        icon: 'cake',
        title: 'วันเกิดของเธอ',
        value: '25 ธันวาคม',
        detail: 'วันที่โลกส่งคนแสนพิเศษมาให้ฉัน',
      },
      {
        id: 'impression',
        icon: 'star',
        title: 'ความประทับใจ',
        value: 'รอยยิ้มของเธอ',
        detail: 'ทำให้ทุกวันธรรมดากลายเป็นวันพิเศษ ♡',
      },
      {
        id: 'wish',
        icon: 'infinity',
        title: 'และสิ่งที่อยากบอก',
        value: 'ขอบคุณที่เข้ามาในชีวิตนะ',
        detail: 'อยากอยู่ด้วยกันไปนานๆ เลย ♡',
      },
    ],
  },
  gameSection: {
    heading: 'Sweet Crush ♡',
    subtitle: '... เรียงลูกกวาดทำลายช่องหัวใจให้ครบ เพื่อลุ้นรับรางวัลจากฉันนะ ♡ ...',
    instruction: 'แตะสลับลูกกวาดที่อยู่ติดกันให้เรียง 3 ชิ้นขึ้นไป เพื่อทำลายช่องหัวใจให้ครบทั้งหมด',
    rewardHeading: 'เย้! ทำลายครบทุกช่องแล้ว ♡',
    rewardSubtitle: 'รางวัลพิเศษที่สุ่มได้สำหรับเธอคือ...',
    replayButtonLabel: 'เล่นสุ่มรางวัลอีกครั้ง',
    homeButtonLabel: 'กลับหน้าแรก',
    rewards: [
      {
        id: 'reward-kiss',
        icon: 'kiss',
        title: 'จุ๊บ 1 ที ♡',
        description: 'คูปองแลกจุ๊บสุดน่ารัก เก็บไว้ใช้ตอนเจอกันได้เลยนะ',
      },
      {
        id: 'reward-cheek',
        icon: 'cheek',
        title: 'หอมแก้มซ้าย-ขวา ♡',
        description: 'หอมแก้มฟอดใหญ่ๆ พร้อมความเอ็นดู 100%',
      },
      {
        id: 'reward-hug',
        icon: 'hug',
        title: 'กอดแน่นๆ 1 นาที ♡',
        description: 'กอดอุ่นๆ เติมพลังใจให้กันแบบไม่มีหมดอายุ',
      },
      {
        id: 'reward-gift',
        icon: 'gift',
        title: 'ตามใจเธอ 1 อย่าง ♡',
        description: 'อยากกินอะไรหรืออยากไปไหน บอกฉันได้เลยนะคนเก่ง',
      },
    ],
  },
};
