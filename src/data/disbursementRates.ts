import type { AdvanceType, ClaimStatus, FiscalRound, MeetingScope, ReceiptIssuerType } from '../types/disbursement';

export interface RateClauseItem {
  id: string;
  sourceDoc: 'memo_2569' | 'announce_2563';
  clauseRef: string;
  sectionGroup: string;
  title: string;
  description: string;
  commitmentCode: string;
  meetingScope: MeetingScope;
  requiresMealOverlap: boolean;
  requiresMeetingDocs: boolean;
  ratePerUnit: number;
  rateMode: 'cap_per_unit' | 'fixed_per_unit' | 'cap_two_dim' | 'lump_sum';
  unitLabel: string;
  secondaryUnitLabel?: string;
  specialNote?: string;
}

export const FACULTY_DEPARTMENTS: string[] = [
  'ภาควิชาวารสารสนเทศ',
  'ภาควิชาการประชาสัมพันธ์',
  'ภาควิชาการสื่อสารมวลชน',
  'ภาควิชาสื่อสารการแสดง',
  'ภาควิชาการภาพยนตร์และภาพนิ่ง',
  'ภาควิชาวาทวิทยาและสื่อสารการแสดง',
  'หลักสูตรนานาชาติ (B.A. in Communication Management)',
  'หน่วยยุทธศาสตร์และติดตาม',
  'งานการเงิน การคลัง และพัสดุ',
  'สำนักงานเลขานุการคณะนิเทศศาสตร์',
];

export const ADVANCE_TYPE_LABELS: Record<AdvanceType, { label: string; short: string; ruleSummary: string }> = {
  revolving: {
    label: 'รองจ่ายหมุนเวียน / รองจ่ายอื่น',
    short: 'หมุนเวียน/อื่น',
    ruleSummary: 'ส่งเบิกที่งานการเงินของส่วนงานภายในวันที่ 7 ของเดือนถัดไป',
  },
  activity: {
    label: 'รองจ่ายสำหรับกิจกรรม / โครงการ',
    short: 'กิจกรรม/โครงการ',
    ruleSummary: 'ทยอยส่งทุกวันที่ 7 ของเดือนถัดไป หรือส่งภายในรอบที่ 1/2 หรือภายใน 7 วันหลังสิ้นสุดกิจกรรม',
  },
  research_service: {
    label: 'รองจ่ายโครงการบริการวิชาการ / โครงการวิจัย',
    short: 'บริการวิชาการ/วิจัย',
    ruleSummary: 'รอบ 1 ส่งภายใน 7 เม.ย. · รอบ 2 ส่งภายใน 7 ต.ค. · งวดสิ้นสุดโครงการส่งภายใน 45 วัน',
  },
};

export const STATUS_LABELS: Record<ClaimStatus, { label: string; tone: 'neutral' | 'info' | 'amber' | 'green' | 'red' }> = {
  draft: { label: 'ฉบับร่าง', tone: 'neutral' },
  submitted: { label: 'ส่งเบิกงานการเงินแล้ว', tone: 'info' },
  verified: { label: 'ตรวจหลักฐานครบ (รอตั้งหนี้)', tone: 'amber' },
  recorded: { label: 'ตั้งหนี้ & บันทึกบัญชีแล้ว', tone: 'green' },
  returned: { label: 'ส่งกลับแก้ไขเอกสาร', tone: 'red' },
};

export const RECEIPT_ISSUER_LABELS: Record<ReceiptIssuerType, string> = {
  juristic: 'นิติบุคคล / ร้านค้าออกใบกำกับ/ใบเสร็จ',
  individual: 'บุคคลธรรมดา (ต้องแนบสำเนาบัตรประชาชน)',
  none: 'ใบสำคัญรับเงิน / ค่าตอบแทนบุคคล',
};

export const RATE_CLAUSES: RateClauseItem[] = [
  // Memo อว 64.10/ยต.024 (20 ก.ค. 2569, มีผล 3 ส.ค. 2569)
  {
    id: 'memo_internal_snack',
    sourceDoc: 'memo_2569',
    clauseRef: 'อว 64.10/ยต.024 ข้อ 1',
    sectionGroup: 'ค่าอาหารว่างและค่าอาหารประชุม (อว 64.10/ยต.024)',
    title: 'คชจ.อาหารว่างราชการ (ประชุมภายในคณะ)',
    description: 'ค่าอาหารว่างและเครื่องดื่มในการจัดประชุมกับหน่วยงานภายในคณะนิเทศศาสตร์',
    commitmentCode: '5032010312',
    meetingScope: 'internal',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 100,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
    specialNote: 'มีผลตั้งแต่ 3 ส.ค. 2569 · แนบใบเสร็จ + หนังสือเชิญ/วาระ + ใบเซ็นชื่อ',
  },
  {
    id: 'memo_internal_meal',
    sourceDoc: 'memo_2569',
    clauseRef: 'อว 64.10/ยต.024 ข้อ 1',
    sectionGroup: 'ค่าอาหารว่างและค่าอาหารประชุม (อว 64.10/ยต.024)',
    title: 'ค่าอาหาร&เครื่องดื่ม (ประชุมภายในคณะ)',
    description: 'ค่าอาหารมื้อหลักและเครื่องดื่มในการจัดประชุมกับหน่วยงานภายในคณะนิเทศศาสตร์',
    commitmentCode: '5032999901',
    meetingScope: 'internal',
    requiresMealOverlap: true,
    requiresMeetingDocs: true,
    ratePerUnit: 200,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
    specialNote: 'เบิกได้เฉพาะประชุมที่มีระยะเวลาคาบเกี่ยวมื้ออาหาร เช่น 09.00–16.00 น.',
  },
  {
    id: 'memo_external_snack',
    sourceDoc: 'memo_2569',
    clauseRef: 'อว 64.10/ยต.024 ข้อ 2',
    sectionGroup: 'ค่าอาหารว่างและค่าอาหารประชุม (อว 64.10/ยต.024)',
    title: 'คชจ.อาหารว่างราชการ (ประชุมกับภายนอกคณะ)',
    description: 'ค่าอาหารว่างและเครื่องดื่มในการจัดประชุมกับหน่วยงานหรือบุคคลภายนอกคณะนิเทศศาสตร์',
    commitmentCode: '5032010312',
    meetingScope: 'external',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 150,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
    specialNote: 'มีผลตั้งแต่ 3 ส.ค. 2569 · แนบใบเสร็จ + หนังสือเชิญ/วาระ + ใบเซ็นชื่อ',
  },
  {
    id: 'memo_external_meal',
    sourceDoc: 'memo_2569',
    clauseRef: 'อว 64.10/ยต.024 ข้อ 2',
    sectionGroup: 'ค่าอาหารว่างและค่าอาหารประชุม (อว 64.10/ยต.024)',
    title: 'ค่าอาหาร&เครื่องดื่ม (ประชุมกับภายนอกคณะ)',
    description: 'ค่าอาหารมื้อหลักและเครื่องดื่มในการจัดประชุมกับหน่วยงานหรือบุคคลภายนอกคณะ',
    commitmentCode: '5032999901',
    meetingScope: 'external',
    requiresMealOverlap: true,
    requiresMeetingDocs: true,
    ratePerUnit: 250,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
    specialNote: 'เบิกได้เฉพาะประชุมที่มีระยะเวลาคาบเกี่ยวมื้ออาหาร เช่น 09.00–16.00 น.',
  },

  // ประกาศคณะนิเทศศาสตร์ พ.ศ. 2563 — ค่าตอบแทน ค่าเบี้ยประชุม ปฏิบัติงานนอกเวลา
  {
    id: 'c_9_7',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 9(7)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'เลขานุการคณะกรรมการบริหารส่วนงาน',
    description: 'ค่าตอบแทนรายเดือนสำหรับเลขานุการคณะกรรมการบริหารส่วนงาน',
    commitmentCode: 'ประกาศ2563-09',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 5000,
    rateMode: 'fixed_per_unit',
    unitLabel: 'เดือน',
  },
  {
    id: 'c_9_9_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 9(9)(ก)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'ประธานและกรรมการผู้ประเมินคุณภาพการศึกษาภายใน',
    description: 'ค่าตอบแทนรายชั่วโมงต่อคน',
    commitmentCode: 'ประกาศ2563-09',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1200,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_9_9_b',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 9(9)(ข)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'ผู้ประสานงานคณะกรรมการผู้ประเมินคุณภาพ',
    description: 'ค่าตอบแทนผู้ประสานงานรายชั่วโมง',
    commitmentCode: 'ประกาศ2563-09',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 200,
    rateMode: 'fixed_per_unit',
    unitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_9_9_c',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 9(9)(ค)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'เหมาจ่ายบริหารจัดการประเมินคุณภาพ (สำหรับประธาน)',
    description: 'ค่าตอบแทนเหมาจ่ายในการบริหารจัดการประเมินคุณภาพสำหรับประธาน',
    commitmentCode: 'ประกาศ2563-09',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 5000,
    rateMode: 'fixed_per_unit',
    unitLabel: 'ครั้ง',
  },
  {
    id: 'c_11_5_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 11(5)(ก)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'เบี้ยประชุมกรรมการบริหารส่วนงาน (บุคคลภายนอก)',
    description: 'ค่าเบี้ยประชุมคณะกรรมการบริหารส่วนงาน กรณีกรรมการที่เป็นบุคคลภายนอก',
    commitmentCode: 'ประกาศ2563-11',
    meetingScope: 'external',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 1500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ครั้ง',
  },
  {
    id: 'c_11_5_b',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 11(5)(ข)-(ค)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'เบี้ยประชุมกรรมการที่เป็นบุคลากร / ผู้ช่วยเลขานุการ',
    description: 'ค่าเบี้ยประชุมคณะกรรมการบริหารส่วนงาน (บุคลากร หรือผู้ช่วยเลขานุการ)',
    commitmentCode: 'ประกาศ2563-11',
    meetingScope: 'internal',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ครั้ง',
  },
  {
    id: 'c_11_15_b',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 11(15)(ข)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'เบี้ยประชุมคณะกรรมการพัสดุ / ตรวจรับพัสดุ (บุคลากร)',
    description: 'คณะกรรมการกำหนดร่างขอบเขตงาน/ประกวดราคา/สอบราคา/คัดเลือก/เฉพาะเจาะจง >500,000/ตรวจรับพัสดุ',
    commitmentCode: 'ประกาศ2563-11',
    meetingScope: 'internal',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ครั้ง',
  },
  {
    id: 'c_11_17',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 11(17)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'ที่ปรึกษา กรรมการ อนุกรรมการ ที่แต่งตั้งเฉพาะบุคคลภายนอก',
    description: 'เบี้ยประชุมสำหรับบุคคลภายนอกที่ส่วนงานแต่งตั้ง',
    commitmentCode: 'ประกาศ2563-11',
    meetingScope: 'external',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 1500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ครั้ง',
  },
  {
    id: 'c_14_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 14(1)',
    sectionGroup: 'ค่าตอบแทน เบี้ยประชุม และล่วงเวลา',
    title: 'ค่าปฏิบัติงานนอกเวลา (พนักงานมหาวิทยาลัย P4-P6)',
    description: 'วันปฏิบัติงานปกติและวันหยุด พนักงานมหาวิทยาลัยระดับ P4-P6 หรือเทียบเท่า',
    commitmentCode: 'ประกาศ2563-14',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 120,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },

  // ค่าใช้จ่ายเกี่ยวกับการเรียน การสอน และการสอบ
  {
    id: 'c_19_1_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 19(1)(ก)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ค่าสอน ป.ตรี (อาจารย์พิเศษ / วิทยากร)',
    description: 'ค่าตอบแทนอาจารย์ผู้บรรยาย/ปฏิบัติการในหลักสูตรปริญญาบัณฑิต หรือประกาศนียบัตร',
    commitmentCode: 'ประกาศ2563-19',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_19_1_b',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 19(1)(ข)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ค่าสอน ป.ตรี ภาคฤดูร้อน (อาจารย์ประจำ)',
    description: 'ชั่วโมงละ 250 บาท/คน หรือเหมาจ่ายวิชาละ 10,000 บาท (หากสอนหลายคนให้แบ่งตามสัดส่วน)',
    commitmentCode: 'ประกาศ2563-19',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 250,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
    specialNote: 'หรือเบิกแบบเหมาจ่ายวิชาละ 10,000 บาท',
  },
  {
    id: 'c_19_2_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 19(2)(ก)-(3)(ก)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ค่าสอน ป.โท / ป.เอก (อาจารย์พิเศษ / วิทยากร)',
    description: 'ค่าตอบแทนอาจารย์ผู้บรรยาย/ปฏิบัติการหลักสูตรปริญญามหาบัณฑิตและดุษฎีบัณฑิต',
    commitmentCode: 'ประกาศ2563-19',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_20_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 20(1)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ผู้ควบคุมการสอบ (นอกเวลาปฏิบัติงานปกติ)',
    description: 'ค่าตอบแทนเกี่ยวกับการสอบตามจำนวนชั่วโมงที่หลักสูตรกำหนด',
    commitmentCode: 'ประกาศ2563-20',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 120,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_20_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 20(2)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ผู้ช่วยควบคุมการสอบ (นอกเวลาปฏิบัติงานปกติ)',
    description: 'ค่าตอบแทนผู้ช่วยคุมสอบตามจำนวนชั่วโมงที่หลักสูตรกำหนด',
    commitmentCode: 'ประกาศ2563-20',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 100,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_20_4_ug_subj',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 20(4)(ก) 1)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ค่าตรวจกระดาษคำตอบ ป.ตรี (อัตนัยล้วน)',
    description: '4 บาท ต่อชั่วโมงสอบ ต่อผู้เข้าสอบ 1 คน ต่อ 1 วิชา',
    commitmentCode: 'ประกาศ2563-20',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 4,
    rateMode: 'cap_two_dim',
    unitLabel: 'ผู้เข้าสอบ (คน)',
    secondaryUnitLabel: 'ชั่วโมงสอบ',
  },
  {
    id: 'c_20_4_grad_subj',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 20(4)(ข) 1)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'ค่าตรวจกระดาษคำตอบ บัณฑิตศึกษา (อัตนัยล้วน)',
    description: '6 บาท ต่อชั่วโมงสอบ ต่อผู้เข้าสอบ 1 คน ต่อ 1 วิชา (อัตนัย+ปรนัย 3 บ. / ปรนัยล้วน 1.5 บ.)',
    commitmentCode: 'ประกาศ2563-20',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 6,
    rateMode: 'cap_two_dim',
    unitLabel: 'ผู้เข้าสอบ (คน)',
    secondaryUnitLabel: 'ชั่วโมงสอบ',
  },
  {
    id: 'c_21_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 21(1)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'สอบโครงร่างวิทยานิพนธ์ ป.โท (ประธานและกรรมการ)',
    description: 'เงินสมนาคุณประธานและกรรมการสอบโครงร่างวิทยานิพนธ์ ระดับปริญญาโท',
    commitmentCode: 'ประกาศ2563-21',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 750,
    rateMode: 'cap_two_dim',
    unitLabel: 'เล่ม',
    secondaryUnitLabel: 'คน (กรรมการ)',
  },
  {
    id: 'c_21_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 21(2)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'สอบโครงร่างวิทยานิพนธ์ ป.เอก (ประธานและกรรมการ)',
    description: 'เงินสมนาคุณประธานและกรรมการสอบโครงร่างวิทยานิพนธ์ ระดับปริญญาเอก',
    commitmentCode: 'ประกาศ2563-21',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1000,
    rateMode: 'cap_two_dim',
    unitLabel: 'เล่ม',
    secondaryUnitLabel: 'คน (กรรมการ)',
  },
  {
    id: 'c_22_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 22(1)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'อาจารย์ที่ปรึกษาวิทยานิพนธ์ ป.โท',
    description: 'เงินสมนาคุณอาจารย์ที่ปรึกษาวิทยานิพนธ์ ระดับปริญญาโท',
    commitmentCode: 'ประกาศ2563-22',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 4000,
    rateMode: 'fixed_per_unit',
    unitLabel: 'เล่ม',
  },
  {
    id: 'c_22_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 22(2)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'อาจารย์ที่ปรึกษาวิทยานิพนธ์ ป.เอก',
    description: 'เงินสมนาคุณอาจารย์ที่ปรึกษาวิทยานิพนธ์ ระดับปริญญาเอก',
    commitmentCode: 'ประกาศ2563-22',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 10000,
    rateMode: 'fixed_per_unit',
    unitLabel: 'เล่ม',
  },
  {
    id: 'c_23_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 23(1)-(2)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'สอบวิทยานิพนธ์ ป.โท (1,500) / ป.เอก (2,000)',
    description: 'เงินสมนาคุณประธานและกรรมการสอบวิทยานิพนธ์ (ไม่รวมอาจารย์ที่ปรึกษาวิทยานิพนธ์)',
    commitmentCode: 'ประกาศ2563-23',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1500,
    rateMode: 'cap_two_dim',
    unitLabel: 'เล่ม',
    secondaryUnitLabel: 'คน (กรรมการ)',
    specialNote: 'ป.โท 1,500 บ./เล่ม/คน · ป.เอก 2,000 บ./เล่ม/คน',
  },
  {
    id: 'c_24_25',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 24–25',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'สอบวัดคุณสมบัติ ป.เอก (2,000) / ประมวลความรู้ (1,000)',
    description: 'เงินสมนาคุณประธานและกรรมการสอบวัดคุณสมบัติระดับ ป.เอก (2,000) หรือประมวลความรู้ (1,000)',
    commitmentCode: 'ประกาศ2563-24',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 2000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ครั้ง',
  },
  {
    id: 'c_26',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 26(1)-(2)',
    sectionGroup: 'การเรียน การสอน และการสอบ',
    title: 'สอบค้นคว้าอิสระ (IS): ที่ปรึกษา 1,000 / กรรมการ 300',
    description: 'เงินสมนาคุณในการสอบผลงานนิสิตทำการศึกษาค้นคว้าอิสระ',
    commitmentCode: 'ประกาศ2563-26',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1000,
    rateMode: 'cap_two_dim',
    unitLabel: 'เล่ม',
    secondaryUnitLabel: 'คน',
  },

  // ค่าใช้จ่ายเกี่ยวกับนิสิต
  {
    id: 'c_27_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 27(1)',
    sectionGroup: 'ค่าใช้จ่ายเกี่ยวกับนิสิต',
    title: 'ค่าจ้างนิสิตช่วยงาน ป.ตรี (ไม่เกิน 7 ชม./วัน)',
    description: 'นิสิตระดับปริญญาตรี ต่อคน ชั่วโมงละ 100 บาท (เศษของชั่วโมงไม่นำมาคำนวณ)',
    commitmentCode: 'ประกาศ2563-27',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 100,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
    specialNote: 'วันละไม่เกิน 7 ชั่วโมง หรือเหมาจ่ายต่องาน/ต่อครั้งตามความเหมาะสม',
  },
  {
    id: 'c_27_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 27(2)',
    sectionGroup: 'ค่าใช้จ่ายเกี่ยวกับนิสิต',
    title: 'ค่าจ้างนิสิตช่วยงาน บัณฑิตศึกษา (ไม่เกิน 7 ชม./วัน)',
    description: 'นิสิตระดับบัณฑิตศึกษา ต่อคน ชั่วโมงละ 150 บาท',
    commitmentCode: 'ประกาศ2563-27',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 150,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },

  // ค่าใช้จ่ายในการฝึกอบรม หรือจัดงาน
  {
    id: 'c_30_1_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 30(1)(ก)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'ค่าวิทยากร / ผู้บรรยาย / ผู้อภิปราย (บุคคลภายนอก)',
    description: 'ชั่วโมงละไม่เกิน 3,000 บาท ต่อคน',
    commitmentCode: 'ประกาศ2563-30',
    meetingScope: 'external',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 3000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_30_1_b',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 30(1)(ข)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'ค่าวิทยากร / ผู้บรรยาย / ผู้อภิปราย (บุคลากร)',
    description: 'ชั่วโมงละไม่เกิน 1,000 บาท ต่อคน',
    commitmentCode: 'ประกาศ2563-30',
    meetingScope: 'internal',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 1000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_30_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 30(2)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'ค่าผู้ช่วยวิทยากร',
    description: 'ชั่วโมงละ 500 บาท ต่อคน',
    commitmentCode: 'ประกาศ2563-30',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 500,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'ชั่วโมง',
  },
  {
    id: 'c_30_3_a',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 30(3)(ก)-(ข)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'บุคลากรจัดฝึกอบรม/จัดงานนอก กทม. (เหมาจ่าย)',
    description: 'วันหยุด 800 บาท/วัน · วันปฏิบัติงานปกติเฉพาะนอกเวลาทำการ 400 บาท/วัน',
    commitmentCode: 'ประกาศ2563-30',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 800,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'วัน',
  },
  {
    id: 'c_31_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 31(1)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'จัดฝึกอบรม/จัดงานใน กทม./ปริมณฑล (จัดพาหนะ)',
    description: 'ค่าที่พัก อาหาร อาหารว่าง เลี้ยงรับรอง ห้องประชุม พาหนะ เฉลี่ยไม่เกิน 3,000 บาท/คน/วัน',
    commitmentCode: 'ประกาศ2563-31',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 3000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'วัน',
    specialNote: 'กรณีมิได้จัดพาหนะเดินทาง: ไม่เกิน 2,000 บาท/คน/วัน (ข้อ 31(2))',
  },
  {
    id: 'c_32_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 32(1)',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'จัดฝึกอบรม/จัดงานนอก กทม./ปริมณฑล (จัดพาหนะ)',
    description: 'ค่าที่พัก อาหาร อาหารว่าง เลี้ยงรับรอง ห้องประชุม พาหนะ เฉลี่ยไม่เกิน 5,000 บาท/คน/วัน',
    commitmentCode: 'ประกาศ2563-32',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 5000,
    rateMode: 'cap_two_dim',
    unitLabel: 'คน',
    secondaryUnitLabel: 'วัน',
    specialNote: 'กรณีมิได้จัดพาหนะเดินทาง: ไม่เกิน 4,000 บาท/คน/วัน (ข้อ 32(2))',
  },
  {
    id: 'c_33',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 33',
    sectionGroup: 'การฝึกอบรม หรือจัดงาน',
    title: 'ค่าใช้สอยและค่าวัสดุในการจัดฝึกอบรม',
    description: 'เบิกจ่ายตามที่จ่ายจริง ไม่เกินครั้งละ 800 บาท ต่อผู้เข้าร่วม 1 คน',
    commitmentCode: 'ประกาศ2563-33',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 800,
    rateMode: 'cap_per_unit',
    unitLabel: 'ผู้เข้าร่วม (คน)',
  },

  // ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ
  {
    id: 'c_53_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 53(1)',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'ค่าอาหารในการประชุม (อาหารว่าง / อาหารเช้า - เกณฑ์ทั่วไป 2563)',
    description: 'มื้อละไม่เกิน 200 บาท/คน (สำหรับคณะนิเทศฯ ตั้งแต่ 3 ส.ค. 2569 ให้ยึดอัตรา อว 64.10/ยต.024)',
    commitmentCode: '5032010312',
    meetingScope: 'internal',
    requiresMealOverlap: false,
    requiresMeetingDocs: true,
    ratePerUnit: 200,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
  },
  {
    id: 'c_53_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 53(2)',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'ค่าอาหารในการประชุม (กลางวัน / เย็น - เกณฑ์ทั่วไป 2563)',
    description: 'มื้อละไม่เกิน 400 บาท/คน (กรณีจำเป็นพิเศษ หัวหน้าส่วนงานสั่งจ่ายได้ไม่เกิน 1 เท่า)',
    commitmentCode: '5032999901',
    meetingScope: 'internal',
    requiresMealOverlap: true,
    requiresMeetingDocs: true,
    ratePerUnit: 400,
    rateMode: 'cap_per_unit',
    unitLabel: 'คน',
  },
  {
    id: 'c_55',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 55',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'ค่าของขวัญหรือของที่ระลึก',
    description: 'เบิกจ่ายตามที่จ่ายจริงคำนึงความเหมาะสมและประหยัด ชิ้นละไม่เกิน 3,000 บาท',
    commitmentCode: 'ประกาศ2563-55',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 3000,
    rateMode: 'cap_per_unit',
    unitLabel: 'ชิ้น',
  },
  {
    id: 'c_56_1',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 56(1)',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'เงินช่วยเหลืองานศพ (บุคลากร บิดา มารดา คู่สมรส บุตร)',
    description: 'ในนามส่วนงานหรือหน่วยงานของมหาวิทยาลัย รายละ 10,000 บาท',
    commitmentCode: 'ประกาศ2563-56',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 10000,
    rateMode: 'fixed_per_unit',
    unitLabel: 'ราย',
  },
  {
    id: 'c_56_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 56(2)',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'ค่าพวงหรีดหรือสิ่งของอื่นสำหรับงานศพ',
    description: 'เบิกจ่ายตามที่จ่ายจริง ชิ้นละไม่เกิน 3,000 บาท',
    commitmentCode: 'ประกาศ2563-56',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 3000,
    rateMode: 'cap_per_unit',
    unitLabel: 'ชิ้น',
  },
  {
    id: 'c_57_2',
    sourceDoc: 'announce_2563',
    clauseRef: 'ข้อ 57(2)',
    sectionGroup: 'ค่าสาธารณูปโภค ค่าใช้สอย และสวัสดิการ',
    title: 'จัดยานพาหนะไปงานศพนอก กทม./ปริมณฑล',
    description: 'ค่าน้ำมัน+เบี้ยเลี้ยงคนขับ หรือค่าเช่ารถตามจ่ายจริง งานละไม่เกิน 5,000 บาท (เช่ารถ+น้ำมันรวมไม่เกินอย่างละ 5,000)',
    commitmentCode: 'ประกาศ2563-57',
    meetingScope: 'na',
    requiresMealOverlap: false,
    requiresMeetingDocs: false,
    ratePerUnit: 5000,
    rateMode: 'cap_per_unit',
    unitLabel: 'งาน',
  },
];

export const FISCAL_MONTHS_ROUND_1 = [
  { monthNum: 10, label: 'ต.ค.', fullLabel: 'ตุลาคม' },
  { monthNum: 11, label: 'พ.ย.', fullLabel: 'พฤศจิกายน' },
  { monthNum: 12, label: 'ธ.ค.', fullLabel: 'ธันวาคม' },
  { monthNum: 1, label: 'ม.ค.', fullLabel: 'มกราคม' },
  { monthNum: 2, label: 'ก.พ.', fullLabel: 'กุมภาพันธ์' },
  { monthNum: 3, label: 'มี.ค.', fullLabel: 'มีนาคม' },
] as const;

export const FISCAL_MONTHS_ROUND_2 = [
  { monthNum: 4, label: 'เม.ย.', fullLabel: 'เมษายน' },
  { monthNum: 5, label: 'พ.ค.', fullLabel: 'พฤษภาคม' },
  { monthNum: 6, label: 'มิ.ย.', fullLabel: 'มิถุนายน' },
  { monthNum: 7, label: 'ก.ค.', fullLabel: 'กรกฎาคม' },
  { monthNum: 8, label: 'ส.ค.', fullLabel: 'สิงหาคม' },
  { monthNum: 9, label: 'ก.ย.', fullLabel: 'กันยายน' },
] as const;

const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

export function formatThaiDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '-';
  const [y, m, d] = isoDate.split('-').map(Number);
  const thaiYear = y + 543;
  return `${d} ${THAI_MONTHS_SHORT[m - 1] ?? ''} ${thaiYear}`;
}

export function formatThaiMonth(ym: string): string {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return '-';
  const [y, m] = ym.split('-').map(Number);
  return `${THAI_MONTHS_SHORT[m - 1] ?? ''} ${y + 543}`;
}

export function formatBaht(amount: number): string {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function computeFiscalMeta(expenseMonth: string): {
  fiscalYear: number;
  fiscalRound: FiscalRound;
  roundCutoffDate: string;
  nextMonth7thDate: string;
} {
  const [yStr, mStr] = (expenseMonth || '2026-10').split('-');
  const yearCE = Number(yStr) || 2026;
  const month = Number(mStr) || 10;

  // Thai fiscal year runs Oct (10) -> Sep (9)
  const fiscalYearCE = month >= 10 ? yearCE + 1 : yearCE;
  const fiscalYear = fiscalYearCE + 543;
  const fiscalRound: FiscalRound = month >= 10 || month <= 3 ? 'round_1' : 'round_2';

  // Round 1 cutoff: 7 April of fiscalYearCE; Round 2 cutoff: 7 October of fiscalYearCE
  const roundCutoffDate =
    fiscalRound === 'round_1'
      ? `${fiscalYearCE}-04-07`
      : `${fiscalYearCE}-10-07`;

  const nextMonth = month === 12 ? 1 : month + 1;
  const nextMonthYear = month === 12 ? yearCE + 1 : yearCE;
  const nextMonth7thDate = `${nextMonthYear}-${String(nextMonth).padStart(2, '0')}-07`;

  return { fiscalYear, fiscalRound, roundCutoffDate, nextMonth7thDate };
}

export function addDaysIso(isoDate: string, days: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function computeDeadlineAndOverdue(
  advanceType: AdvanceType,
  expenseMonth: string,
  projectEndDate: string,
  submitDate: string,
): {
  fiscalYear: number;
  fiscalRound: FiscalRound;
  deadlineDate: string;
  roundCutoffDate: string;
  isOverdueRound: boolean;
} {
  const { fiscalYear, fiscalRound, roundCutoffDate, nextMonth7thDate } = computeFiscalMeta(expenseMonth);

  let deadlineDate = nextMonth7thDate;
  if (advanceType === 'activity' && projectEndDate && /^\d{4}-\d{2}-\d{2}$/.test(projectEndDate)) {
    const afterEnd7 = addDaysIso(projectEndDate, 7);
    deadlineDate = afterEnd7 > nextMonth7thDate ? afterEnd7 : nextMonth7thDate;
  } else if (advanceType === 'research_service') {
    if (projectEndDate && /^\d{4}-\d{2}-\d{2}$/.test(projectEndDate)) {
      deadlineDate = addDaysIso(projectEndDate, 45);
    } else {
      deadlineDate = roundCutoffDate;
    }
  }

  const effectiveCompareDate =
    submitDate && /^\d{4}-\d{2}-\d{2}$/.test(submitDate)
      ? submitDate
      : new Date().toISOString().slice(0, 10);

  // Step 2 trigger: submitted after April 7 (Round 1) or October 7 (Round 2)
  const isOverdueRound = effectiveCompareDate > roundCutoffDate;

  return {
    fiscalYear,
    fiscalRound,
    deadlineDate,
    roundCutoffDate,
    isOverdueRound,
  };
}

export function computeMaxAllowedAmount(
  clause: RateClauseItem,
  unitCount: number,
  secondaryCount: number,
): number {
  const safeUnits = Math.max(0, Number(unitCount) || 0);
  const safeSecondary = Math.max(1, Number(secondaryCount) || 1);
  if (clause.rateMode === 'cap_two_dim') {
    return clause.ratePerUnit * safeUnits * safeSecondary;
  }
  return clause.ratePerUnit * safeUnits;
}
