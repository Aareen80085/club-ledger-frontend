import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BudgetItemDto, ClubView } from '../../core/models/portal.models';
import { PortalApiService } from '../../core/services/portal-api.service';
import { countWords } from '../../core/utils/format.utils';

interface PresetTemplate {
  title: string;
  decisionRequested: string;
  purpose: string;
  targetAudience: string;
  expectedAttendees: number;
  successGoals: string;
  eventFormat: string;
  eventTheme: string;
  eventTime: string;
  venue: string;
  schedule: string;
  deliverables: string;
  responsibilities: string;
  milestones: string;
  buffer: number;
  sponsorship: number;
  items: BudgetItemDto[];
  risks: string;
}

const PRESETS: Record<string, PresetTemplate> = {
  hackathon: {
    title: 'Campus 36-Hour Software Hackathon',
    decisionRequested: 'Full Budget Grant & Auditorium Complex Authorization',
    purpose: 'Cultivate intensive collaborative software engineering, rapid prototyping, and peer mentorship among undergraduate and graduate student developers across all campus engineering departments. Participants will tackle real-world societal and industry sustainability problem statements over a continuous 36-hour sprint, strengthening technical problem-solving skills, open-source project portfolios, teamwork under tight deadlines, and meaningful connections with alumni engineering mentors.',
    targetAudience: 'Undergraduate & Graduate Students (All Branches)',
    expectedAttendees: 300,
    successGoals: '60+ prototype repos on GitHub, 85%+ student satisfaction, 3 sponsor showcases',
    eventFormat: 'IN_PERSON',
    eventTheme: 'Resilient Software & Open-Source Innovation',
    eventTime: 'Day 1 09:00 AM - Day 2 09:00 PM',
    venue: 'Main Auditorium & Computer Lab Complex',
    schedule: 'Day 1 09:00 Participant Check-In and Kit Distribution | 10:30 Inaugural Keynote and Problem Statement Reveal | 12:00 Coding Sprint Commences | 19:00 First Mentorship Checkpoint | Day 2 08:00 Mid-Point Prototype Evaluation | 13:00 Final Code Freeze | 14:30 Live Jury Pitch Presentations | 17:30 Valedictory Ceremony and Prize Distribution.',
    deliverables: 'Participant ID badges, event leaderboard web app, high-speed LAN switches, overnight refreshments',
    responsibilities: 'Tech Ops: Club Lead; Logistics: Event Sec; Hospitality: Volunteers; Judging: Faculty Panel',
    milestones: 'T-14: Main Auditorium and backup generator reserved with estate office | T-10: Sponsor problem statements and judging rubrics finalized | T-7: Team registration portal closed and 300 participant badges printed | T-3: Network VLAN switches and projector AV systems stress-tested | T-1: Catering vendor delivery confirmed | T-0: Live hackathon execution.',
    buffer: 5000,
    sponsorship: 15000,
    items: [
      { category: 'AWARDS_PRIZES', description: '1st, 2nd & Track Winner Prize Pool', amount: 25000 },
      { category: 'REFRESHMENTS', description: 'Overnight Meals, Coffee & Snacks for 300 attendees', amount: 22000 },
      { category: 'MARKETING', description: 'Badges, Vinyl Banners & Welcome Kits', amount: 5000 }
    ],
    risks: 'Risk: Campus Wi-Fi congestion or localized electrical power outage during peak build hours -> Mitigation: Dedicated wired gigabit VLAN switches deployed across lab tables alongside automatic 40kVA campus generator backup. Risk: Participant medical fatigue overnight -> Mitigation: Campus infirmary nurse on standby with hydration and rest zone.'
  },
  workshop: {
    title: 'Autonomous Robotics & ROS2 Hardware Workshop',
    decisionRequested: 'Hardware Kit Subsidy & Mechanical Bay Access',
    purpose: 'Bridge theoretical control systems and embedded programming with practical hands-on assembly of autonomous wheeled mobile robots using Robot Operating System (ROS2) and LIDAR obstacle detection sensors. Students from multiple engineering cohorts will configure Linux nodes, calibrate motor drivers, write path-planning logic, and test real hardware prototypes, building essential mechatronics engineering skills beyond classroom lectures.',
    targetAudience: 'Engineering Students interested in Mechatronics & Embedded Systems',
    expectedAttendees: 120,
    successGoals: '25 working autonomous rovers assembled, 100% ROS2 node deployment completion',
    eventFormat: 'IN_PERSON',
    eventTheme: 'Autonomous Mobile Navigation & Sensor Fusion',
    eventTime: 'Saturday 09:30 AM - 05:30 PM',
    venue: 'Mechanical Seminar Hall & Robotics Bay',
    schedule: '09:30 Registration and Hardware Kit Allocation | 10:15 ROS2 Architecture and Sensor Fusion Lecture | 11:30 Chassis Assembly and Motor Driver Wiring Lab | 13:00 Networking Lunch Break | 14:00 LIDAR SLAM Calibration and Obstacle Avoidance Coding | 16:30 Autonomous Maze Navigation Demo Race | 17:15 Certificates and Closing Remarks.',
    deliverables: '25 rover chassis kits, pre-flashed Ubuntu ROS2 USB drives, indoor obstacle arena',
    responsibilities: 'Hardware Lead: Robotics Treasurer; Software: ROS Lead; Venue AV: Tech Committee',
    milestones: 'T-14: Mechanical Seminar Hall and Robotics Bay safety clearance secured | T-10: 25 microcontroller and LIDAR component kits procured from certified vendors | T-7: Pre-configured Ubuntu ROS2 USB images tested on lab workstations | T-2: Soldering irons and electrical extension strips safety-checked | T-0: Live full-day workshop.',
    buffer: 2000,
    sponsorship: 5000,
    items: [
      { category: 'VENUE_LOGISTICS', description: 'Rover Hardware Kits, Jumpers & Sensors', amount: 15000 },
      { category: 'SPEAKER_HONORARIUM', description: 'Visiting Industry Robotics Mentor Honorarium', amount: 10000 },
      { category: 'REFRESHMENTS', description: 'Working Lunch & Tea for Participants', amount: 5000 }
    ],
    risks: 'Risk: Component shipment delay or faulty microcontroller boards -> Mitigation: Spare component kits sourced from two local electronics suppliers 7 days prior. Risk: Electrical short-circuit during student breadboard wiring -> Mitigation: Fuse-protected buck converters installed on every rover kit with faculty lab supervisor present.'
  },
  keynote: {
    title: 'Distinguished Industry Keynote & Panel Summit',
    decisionRequested: 'Speaker Honorarium Grant & Lecture Hall Authorization',
    purpose: 'Host senior engineering architects and industry technology leaders on campus to share real-world lessons on distributed systems reliability, ethical artificial intelligence, and career pathways for graduating engineers. This interactive summit equips students with architectural insights, live Q&A engagement, and structured alumni networking opportunities that bridge academic coursework with enterprise software engineering practice.',
    targetAudience: 'All Engineering Cohorts & Faculty',
    expectedAttendees: 200,
    successGoals: '200+ attendees, 45-minute Q&A panel engagement, recorded video archive published',
    eventFormat: 'HYBRID',
    eventTheme: 'Building Reliable Systems at Scale',
    eventTime: 'Friday 02:00 PM - 06:00 PM',
    venue: 'Lecture Theatre 1 (Main Academic Block)',
    schedule: '14:00 Audience Seating and AV Stream Check | 14:15 Welcome Address by Faculty Mentor | 14:30 Distinguished Industry Keynote on Distributed Systems | 15:45 Interactive Fireside Chat and Student Q&A | 16:45 High Tea and Alumni Mentorship Networking | 17:45 Memento Presentation and Vote of Thanks.',
    deliverables: 'Live stream broadcast link, podium audio recording, stage banners, speaker mementos',
    responsibilities: 'Speaker Liaison: Club President; AV Streaming: Media Cell; Hospitality: Event Crew',
    milestones: 'T-14: Keynote speaker travel itinerary and Lecture Theatre 1 booking confirmed | T-10: Hybrid streaming link and campus registration page published | T-7: Stage podium banners and speaker mementos ordered | T-2: Microphone and projector compatibility dry run completed | T-0: Live hybrid keynote summit.',
    buffer: 1500,
    sponsorship: 0,
    items: [
      { category: 'SPEAKER_HONORARIUM', description: 'Guest Speaker Travel & Honorarium', amount: 15000 },
      { category: 'REFRESHMENTS', description: 'High Tea & Snacks for Attendees', amount: 6000 },
      { category: 'MARKETING', description: 'Campus Poster Boards & Event Programs', amount: 2000 }
    ],
    risks: 'Risk: Flight delay or travel disruption affecting visiting guest speaker -> Mitigation: Hybrid high-definition Zoom conference link pre-configured on main auditorium projector with direct telephone hotline to speaker. Risk: Auditorium capacity overflow beyond seating capacity -> Mitigation: Overflow live stream broadcast arranged in adjacent seminar room with standby seating.'
  },
  cultural: {
    title: 'Annual Campus Acoustic Night & Open Mic',
    decisionRequested: 'Acoustic Equipment Rental & Amphitheatre Authorization',
    purpose: 'Provide a vibrant creative platform for student acoustic musicians, lyricists, vocalists, and performing artists to showcase original artistic compositions before the campus community. This cultural enrichment evening fosters campus artistic expression, inter-departmental collaboration, stage confidence, and student wellness, strengthening institutional cultural heritage and offering a professionally managed sound stage for rising musical and literary talents.',
    targetAudience: 'Entire University Campus & Faculty',
    expectedAttendees: 400,
    successGoals: '25 student performances, zero sound delays, full campus participation',
    eventFormat: 'IN_PERSON',
    eventTheme: 'Acoustic Harmony & Student Expression',
    eventTime: 'Saturday 06:00 PM - 10:00 PM',
    venue: 'Campus Open Air Amphitheatre',
    schedule: '18:00 Welcome remarks and opening acoustic guitar duet performances | 18:45 Original poetry and spoken-word literature recitals by campus writers | 19:30 Inter-hostel instrumental ensemble and fusion band musical showcase | 20:30 Headlining student acoustic performance and collaborative jam session | 21:30 Audience choice voting, faculty appreciation address, award memento distribution, and concluding vote of thanks.',
    deliverables: 'Stage lighting setup, PA speakers, sound engineer console, participant mementos',
    responsibilities: 'Stage Manager: Cultural Sec; Sound Console: Audio Club; Security: Volunteers',
    milestones: 'T-14: Campus Open Air Amphitheatre reserved with administrative estate clearance | T-10: Student acoustic audition screenings conducted and final performance schedule curated | T-7: Professional sound mixer, condenser microphones, and stage floodlights contracted | T-3: Rehearsal sound checks and electrical distribution boxes inspected | T-1: Stage safety and perimeter volunteer cordons established | T-0: Live acoustic evening performance.',
    buffer: 3000,
    sponsorship: 8000,
    items: [
      { category: 'VENUE_LOGISTICS', description: 'Professional Sound Equipment & Stage Lights Rental', amount: 18000 },
      { category: 'REFRESHMENTS', description: 'Hot Chocolate & Snacks for Performers and Crew', amount: 5000 },
      { category: 'AWARDS_PRIZES', description: 'Best Performance Trophies & Certificates', amount: 4000 }
    ],
    risks: 'Risk: Sudden adverse weather conditions or evening rainfall -> Mitigation: Covered Auditorium Hall A reserved on standby with immediate 15-minute equipment relocation protocol. Risk: Audio feedback or microphone technical failure during live set -> Mitigation: Professional external sound engineer present on-site with duplicate wired microphones and redundant acoustic amplifier channels.'
  }
};

@Component({
  selector: 'app-grant-wizard',
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
    <div class="wizard-card animate-fade-in-up">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
        <div>
          <span class="executive-badge"><i class="fa-solid fa-file-signature"></i> Official University Grant Proposal</span>
          <h2 style="font-size:1.5rem; font-weight:700; margin:4px 0 2px;">Apply for Event Grant</h2>
          <p style="font-size:0.86rem; color:var(--text-secondary); margin:0;">
            Complete the 6-step proposal dossier for Dean of Student Affairs review and escrow allocation.
          </p>
        </div>
        <button type="button" class="btn btn-outline" style="font-size:0.85rem; padding:6px 12px;" (click)="cancelled.emit()">
          <i class="fa-solid fa-xmark"></i> Close Wizard
        </button>
      </div>

      <div class="template-chips-bar">
        <span style="font-size:0.82rem; font-weight:700; color:var(--text-secondary);">
          <i class="fa-solid fa-bolt" style="color:var(--brand-finance-amber);"></i> Quick-Fill Preset:
        </span>
        <button type="button" class="template-chip" (click)="applyTemplate('hackathon')"><i class="fa-solid fa-laptop-code" style="color:var(--brand-forest-green);"></i> 36h Hackathon</button>
        <button type="button" class="template-chip" (click)="applyTemplate('workshop')"><i class="fa-solid fa-robot" style="color:#0369A1;"></i> Robotics Workshop</button>
        <button type="button" class="template-chip" (click)="applyTemplate('keynote')"><i class="fa-solid fa-chalkboard-user" style="color:#B45309;"></i> Industry Keynote</button>
        <button type="button" class="template-chip" (click)="applyTemplate('cultural')"><i class="fa-solid fa-masks-theater" style="color:#7C3AED;"></i> Cultural Evening</button>
      </div>

      <div class="stepper-nav">
        @for (s of stepTitles; track $index) {
          <div
            class="step-node"
            [class.active]="currentStep() === $index + 1"
            [class.completed]="$index + 1 < currentStep()"
            (click)="jumpToStep($index + 1)"
          >
            <div class="step-bubble">{{ $index + 1 }}</div>
            <div class="step-label">{{ s }}</div>
          </div>
        }
      </div>

      <form class="form-group" style="gap:20px;" (ngSubmit)="submitProposal()">
        @if (currentStep() === 1) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-heading"></i> Step 1 of 6: Header &amp; Institutional Ask
            </div>
            <div class="form-row-2" style="margin-bottom:14px;">
              <div class="input-field">
                <label>Hosting Campus Club <span style="color:#DC2626;">*</span></label>
                <select name="clubId" [(ngModel)]="clubId" required>
                  @for (c of clubs; track c.id) {
                    <option [ngValue]="c.id">{{ c.name }} ({{ c.category }})</option>
                  }
                </select>
                <span style="font-size:0.78rem; color:var(--text-muted);">Only clubs where you hold President or Treasurer office can be selected.</span>
              </div>
              <div class="input-field">
                <label>Event Title <span style="color:#DC2626;">*</span></label>
                <input name="title" [(ngModel)]="title" maxlength="120" required placeholder="e.g. National 36-Hour Hackathon 2025">
                <span style="font-size:0.78rem; color:var(--text-muted);">Concise, formal institutional name for the grant record.</span>
              </div>
            </div>
            <div class="form-row-2">
              <div class="input-field">
                <label>Exact Decision Requested <span style="color:#DC2626;">*</span></label>
                <input name="decisionRequested" [(ngModel)]="decisionRequested" required>
                <span style="font-size:0.78rem; color:var(--text-muted);">Specify whether seeking full funding, partial subsidy, or venue clearance.</span>
              </div>
              <div class="input-field">
                <label>Approval Deadline</label>
                <input name="approvalDeadline" [(ngModel)]="approvalDeadline" type="date">
                <span style="font-size:0.78rem; color:var(--text-muted);">Date by which your club requires final Dean sanction.</span>
              </div>
            </div>
          </div>
        }

        @if (currentStep() === 2) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-bullseye"></i> Step 2 of 6: Purpose &amp; Objectives
            </div>
            <div class="input-field" style="margin-bottom:14px;">
              <label>Core Purpose &amp; Rationale ("Why does this event exist?") <span style="color:#DC2626;">*</span></label>
              <textarea name="purpose" [(ngModel)]="purpose" rows="3" maxlength="1200" required placeholder="Describe the educational, technical, or community need this event fulfills on campus..."></textarea>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span style="font-size:0.78rem; color:var(--text-muted);">Explain pedagogical/technical benefits for campus. At least 50 words required.</span>
                <span class="word-count-badge" [class.valid]="wordCount(purpose) >= 50">
                  <i [class]="wordCount(purpose) >= 50 ? 'fa-solid fa-circle-check' : 'fa-solid fa-pen-nib'"></i>
                  {{ wordCount(purpose) }} / 50 words
                </span>
              </div>
            </div>
            <div class="form-row-2" style="margin-bottom:14px;">
              <div class="input-field">
                <label>Target Audience</label>
                <input name="targetAudience" [(ngModel)]="targetAudience" placeholder="e.g. Undergrad & Graduate Students">
              </div>
              <div class="input-field">
                <label>Expected Student Attendance <span style="color:#DC2626;">*</span></label>
                <input name="expectedAttendees" [(ngModel)]="expectedAttendees" type="number" min="1" required>
              </div>
            </div>
            <div class="input-field">
              <label>Measurable Success Goals / KPIs</label>
              <input name="successGoals" [(ngModel)]="successGoals" placeholder="e.g. 50+ prototype repos created; 85%+ satisfaction">
            </div>
          </div>
        }

        @if (currentStep() === 3) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-map-location-dot"></i> Step 3 of 6: Concept, Date &amp; Campus Venue
            </div>
            <div class="form-row-2" style="margin-bottom:14px;">
              <div class="input-field">
                <label>Event Delivery Format</label>
                <select name="eventFormat" [(ngModel)]="eventFormat">
                  <option value="IN_PERSON">In-Person (On-Campus)</option>
                  <option value="HYBRID">Hybrid (In-Person + Live Stream)</option>
                  <option value="VIRTUAL">Virtual (Webinar / Online)</option>
                </select>
              </div>
              <div class="input-field">
                <label>Event Theme / Core Subject</label>
                <input name="eventTheme" [(ngModel)]="eventTheme" placeholder="e.g. Distributed Systems & Open Source Resilience">
              </div>
            </div>
            <div class="form-row-2" style="margin-bottom:14px;">
              <div class="input-field">
                <label>Event Date <span style="color:#DC2626;">*</span></label>
                <input name="eventDate" [(ngModel)]="eventDate" type="date" required>
                <span style="font-size:0.78rem; color:var(--text-muted);">Anti-exploit lock: Venue cannot be double-booked on this date.</span>
              </div>
              <div class="input-field">
                <label>Event Timing</label>
                <input name="eventTime" [(ngModel)]="eventTime">
              </div>
            </div>
            <div class="input-field" style="margin-bottom:14px;">
              <label>Campus Venue <span style="color:#DC2626;">*</span></label>
              <input name="venue" [(ngModel)]="venue" maxlength="120" required placeholder="e.g. Campus Main Auditorium & Computer Lab 3">
            </div>
            <div class="input-field">
              <label>High-Level Schedule / Agenda Outline <span style="color:#DC2626;">*</span></label>
              <textarea name="schedule" [(ngModel)]="highLevelSchedule" rows="3" maxlength="1200" required></textarea>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span style="font-size:0.78rem; color:var(--text-muted);">Provide detailed chronological event agenda. At least 50 words required.</span>
                <span class="word-count-badge" [class.valid]="wordCount(highLevelSchedule) >= 50">
                  <i [class]="wordCount(highLevelSchedule) >= 50 ? 'fa-solid fa-circle-check' : 'fa-solid fa-pen-nib'"></i>
                  {{ wordCount(highLevelSchedule) }} / 50 words
                </span>
              </div>
            </div>
          </div>
        }

        @if (currentStep() === 4) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-timeline"></i> Step 4 of 6: Scope, Owners &amp; Milestones
            </div>
            <div class="input-field" style="margin-bottom:14px;">
              <label>Key Deliverables</label>
              <input name="keyDeliverables" [(ngModel)]="keyDeliverables" placeholder="e.g. Participant badges, problem statements, kits">
            </div>
            <div class="input-field" style="margin-bottom:14px;">
              <label>Team &amp; Vendor Responsibilities</label>
              <input name="teamResponsibilities" [(ngModel)]="teamResponsibilities" placeholder="e.g. Overall Lead: Aareen; Catering: Rohan">
            </div>
            <div class="input-field">
              <label>Planning Milestones Leading to Event Day <span style="color:#DC2626;">*</span></label>
              <textarea name="planningMilestones" [(ngModel)]="planningMilestones" rows="3" maxlength="1200" required></textarea>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span style="font-size:0.78rem; color:var(--text-muted);">Outline major preparation milestones (T-14, T-7, T-2, T-0). At least 50 words required.</span>
                <span class="word-count-badge" [class.valid]="wordCount(planningMilestones) >= 50">
                  <i [class]="wordCount(planningMilestones) >= 50 ? 'fa-solid fa-circle-check' : 'fa-solid fa-pen-nib'"></i>
                  {{ wordCount(planningMilestones) }} / 50 words
                </span>
              </div>
            </div>
          </div>
        }

        @if (currentStep() === 5) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:6px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-coins"></i> Step 5 of 6: Itemized Budget &amp; Funding
            </div>
            <p style="font-size:0.85rem; color:var(--text-secondary); margin:0 0 14px;">
              All student proposals require itemized breakdowns. Add realistic line items for each expense category.
            </p>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.78rem;" (click)="addLineItem('REFRESHMENTS', 'Lunch & Tea', 10000)">+ Catering</button>
                <button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.78rem;" (click)="addLineItem('AWARDS_PRIZES', 'Track Winners Cash Pool', 20000)">+ Prizes</button>
                <button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.78rem;" (click)="addLineItem('SPEAKER_HONORARIUM', 'Honorarium & Travel', 12000)">+ Honorarium</button>
                <button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.78rem;" (click)="addLineItem('MARKETING', 'Banners & Badges', 5000)">+ Marketing</button>
              </div>
              <button type="button" class="btn btn-secondary" style="padding:5px 12px; font-size:0.83rem;" (click)="addLineItem()">
                <i class="fa-solid fa-plus"></i> Add Item
              </button>
            </div>

            <div style="display:grid; gap:8px; margin-bottom:16px;">
              @for (item of items; track $index) {
                <div style="display:grid; grid-template-columns:130px 1fr 90px 32px; gap:8px; align-items:center;">
                  <select [name]="'cat_' + $index" [(ngModel)]="item.category">
                    <option value="VENUE_LOGISTICS">Venue &amp; AV</option>
                    <option value="SPEAKER_HONORARIUM">Honorarium</option>
                    <option value="REFRESHMENTS">Food / Drinks</option>
                    <option value="AWARDS_PRIZES">Prizes / Cash</option>
                    <option value="MARKETING">Banners / Kits</option>
                  </select>
                  <input [name]="'desc_' + $index" [(ngModel)]="item.description" placeholder="Item description..." required>
                  <input [name]="'amt_' + $index" [(ngModel)]="item.amount" type="number" min="1" placeholder="₹" required>
                  <button type="button" class="btn btn-outline" style="padding:4px 8px; color:#DC2626;" (click)="removeLineItem($index)">✕</button>
                </div>
              }
            </div>

            <div class="form-row-2">
              <div class="input-field">
                <label>Contingency Buffer (₹)</label>
                <input name="contingencyBuffer" [(ngModel)]="contingencyBuffer" type="number" min="0">
              </div>
              <div class="input-field">
                <label>Expected Sponsorship Offset (₹)</label>
                <input name="expectedSponsorship" [(ngModel)]="expectedSponsorship" type="number" min="0">
              </div>
            </div>

            <div class="live-summary-card">
              <div style="font-weight:700; font-size:0.9rem; color:var(--brand-forest-green); margin-bottom:8px;">
                <i class="fa-solid fa-calculator"></i> Real-Time Financial Summary
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px, 1fr)); gap:12px; font-size:0.88rem;">
                <div>
                  <span style="color:var(--text-muted); font-size:0.76rem; display:block;">GROSS LINE ITEMS</span>
                  <strong style="font-size:1.05rem;">₹{{ grossTotal() | number:'1.0-0' }}</strong>
                </div>
                <div>
                  <span style="color:var(--text-muted); font-size:0.76rem; display:block;">+ CONTINGENCY BUFFER</span>
                  <strong style="color:#0369A1;">+₹{{ (contingencyBuffer || 0) | number:'1.0-0' }}</strong>
                </div>
                <div>
                  <span style="color:var(--text-muted); font-size:0.76rem; display:block;">- SPONSORSHIP OFFSET</span>
                  <strong style="color:#15803D;">-₹{{ (expectedSponsorship || 0) | number:'1.0-0' }}</strong>
                </div>
                <div style="border-left:1.5px solid var(--border-subtle); padding-left:14px;">
                  <span style="color:var(--text-muted); font-size:0.76rem; display:block;">NET ASK FROM TREASURY</span>
                  <strong style="color:var(--brand-forest-green); font-size:1.25rem;">₹{{ netTotal() | number:'1.0-0' }}</strong>
                </div>
              </div>
            </div>
          </div>
        }

        @if (currentStep() === 6) {
          <div class="wizard-step-pane active">
            <div style="font-size:1.1rem; font-weight:700; color:var(--brand-forest-green); margin-bottom:14px; display:flex; align-items:center; gap:8px;">
              <i class="fa-solid fa-shield-halved"></i> Step 6 of 6: Operational Risks &amp; Official Review
            </div>
            <div class="input-field" style="margin-bottom:18px;">
              <label>Operational, Attendance &amp; Technical Risks &amp; Mitigation <span style="color:#DC2626;">*</span></label>
              <textarea name="risksAndMitigation" [(ngModel)]="risksAndMitigation" rows="3" maxlength="1200" required></textarea>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
                <span style="font-size:0.78rem; color:var(--text-muted);">Specify operational hazards, equipment failure, and backup plans. At least 50 words required.</span>
                <span class="word-count-badge" [class.valid]="wordCount(risksAndMitigation) >= 50">
                  <i [class]="wordCount(risksAndMitigation) >= 50 ? 'fa-solid fa-circle-check' : 'fa-solid fa-pen-nib'"></i>
                  {{ wordCount(risksAndMitigation) }} / 50 words
                </span>
              </div>
            </div>

            <div class="dossier-preview-box" style="border:1.5px solid var(--border-subtle); border-radius:10px; padding:18px; background:#FAFCF9; margin-bottom:18px;">
              <div style="font-weight:700; font-size:0.92rem; color:var(--brand-forest-green); margin-bottom:10px; display:flex; align-items:center; gap:8px;">
                <i class="fa-solid fa-file-contract"></i> Executive Dossier Preview
              </div>
              <div style="display:grid; gap:8px; font-size:0.86rem; color:var(--text-secondary);">
                <div><strong>Event Title:</strong> {{ title || 'Untitled Event' }}</div>
                <div><strong>Venue &amp; Date:</strong> {{ venue || 'TBD' }} on {{ eventDate || 'TBD' }} ({{ eventAttendeesLabel() }})</div>
                <div><strong>Treasury Ask:</strong> <span style="color:var(--brand-forest-green); font-weight:700;">₹{{ netTotal() | number:'1.0-0' }}</span> ({{ items.length }} line items)</div>
              </div>
            </div>

            <div class="consent-check-box" style="display:flex; align-items:flex-start; gap:10px; padding:12px; background:#F1F5EE; border-radius:8px; border:1px solid transparent;">
              <input type="checkbox" id="wizConsentCheck" name="consentCheck" [(ngModel)]="consentChecked" required style="width:auto; margin-top:3px;">
              <label for="wizConsentCheck" style="font-size:0.85rem; color:var(--text-primary); cursor:pointer;">
                I hereby confirm as an authorized Club Executive that all details in this proposal are authentic, quotes reflect actual market costs, and our executive committee agrees to complete post-event bill reconciliation within 14 days of disbursement.
              </label>
            </div>
          </div>
        }

        <div class="wizard-actions-bar">
          <button type="button" class="btn btn-outline" style="font-size:0.88rem;" [style.visibility]="currentStep() === 1 ? 'hidden' : 'visible'" (click)="prevStep()">
            <i class="fa-solid fa-arrow-left"></i> Previous Step
          </button>
          <div style="font-size:0.85rem; font-weight:600; color:var(--text-secondary);">
            Step {{ currentStep() }} of 6
          </div>
          <div style="display:flex; gap:10px;">
            @if (currentStep() < 6) {
              <button type="button" class="btn btn-primary" style="font-size:0.88rem;" (click)="nextStep()">
                Continue to Next Step <i class="fa-solid fa-arrow-right"></i>
              </button>
            } @else {
              <button type="submit" class="btn btn-primary" style="font-size:0.9rem; padding:10px 22px; background:var(--brand-forest-green); color:#FFFFFF;">
                <i class="fa-solid fa-paper-plane"></i> Submit Official Grant Proposal
              </button>
            }
          </div>
        </div>
      </form>
    </div>
  `
})
export class GrantWizardComponent implements OnInit {
  private readonly api = inject(PortalApiService);

  @Input() clubs: ClubView[] = [];
  @Output() cancelled = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<void>();

  readonly currentStep = signal(1);
  readonly stepTitles = ['Header & Ask', 'Objectives', 'Date & Venue', 'Scope & Team', 'Budget & Funding', 'Review & Submit'];

  clubId = 0;
  title = '';
  decisionRequested = 'Full Budget Grant & Venue Authorization';
  approvalDeadline = '';
  purpose = '';
  targetAudience = '';
  expectedAttendees = 150;
  successGoals = '';
  eventFormat = 'IN_PERSON';
  eventTheme = '';
  eventDate = '';
  eventTime = '09:00 AM - 05:00 PM';
  venue = '';
  highLevelSchedule = '';
  keyDeliverables = '';
  teamResponsibilities = '';
  planningMilestones = '';
  contingencyBuffer = 0;
  expectedSponsorship = 0;
  risksAndMitigation = '';
  consentChecked = false;
  items: BudgetItemDto[] = [
    { category: 'AWARDS_PRIZES', description: '1st & 2nd Place Prize Pool', amount: 25000 },
    { category: 'REFRESHMENTS', description: 'Participant Catering & Drinks', amount: 20000 },
    { category: 'MARKETING', description: 'Banners & Registration Badges', amount: 5000 }
  ];

  wordCount = countWords;

  ngOnInit(): void {
    if (this.clubs.length && !this.clubId) {
      this.clubId = this.clubs[0].id;
    }
  }

  grossTotal(): number {
    return this.items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  }

  netTotal(): number {
    return Math.max(0, this.grossTotal() + (Number(this.contingencyBuffer) || 0) - (Number(this.expectedSponsorship) || 0));
  }

  eventAttendeesLabel(): string {
    return `~${this.expectedAttendees || 0} attendees`;
  }

  addLineItem(category = 'VENUE_LOGISTICS', description = '', amount = 0): void {
    this.items.push({ category, description, amount });
  }

  removeLineItem(idx: number): void {
    this.items.splice(idx, 1);
  }

  applyTemplate(key: string): void {
    const t = PRESETS[key];
    if (!t) return;
    this.title = t.title;
    this.decisionRequested = t.decisionRequested;
    this.purpose = t.purpose;
    this.targetAudience = t.targetAudience;
    this.expectedAttendees = t.expectedAttendees;
    this.successGoals = t.successGoals;
    this.eventFormat = t.eventFormat;
    this.eventTheme = t.eventTheme;
    this.eventTime = t.eventTime;
    this.venue = t.venue;
    this.highLevelSchedule = t.schedule;
    this.keyDeliverables = t.deliverables;
    this.teamResponsibilities = t.responsibilities;
    this.planningMilestones = t.milestones;
    this.contingencyBuffer = t.buffer;
    this.expectedSponsorship = t.sponsorship;
    this.risksAndMitigation = t.risks;
    this.items = t.items.map(i => ({ ...i }));

    const today = new Date();
    if (!this.eventDate) {
      this.eventDate = new Date(today.getTime() + 20 * 86400000).toISOString().split('T')[0];
    }
    if (!this.approvalDeadline) {
      this.approvalDeadline = new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0];
    }
    this.api.setStatus(`Applied "${t.title}" preset template across all 6 steps.`, true);
  }

  validateStep(step: number): boolean {
    this.api.clearStatus();
    if (step === 1 && !this.title.trim()) {
      this.api.setStatus('Please enter an Event Title in Step 1.');
      return false;
    }
    if (step === 2 && countWords(this.purpose) < 50) {
      this.api.setStatus(`Core Purpose requires at least 50 words (currently ${countWords(this.purpose)} words).`);
      return false;
    }
    if (step === 3) {
      if (!this.eventDate || !this.venue.trim()) {
        this.api.setStatus('Event Date and Campus Venue are required in Step 3.');
        return false;
      }
      if (countWords(this.highLevelSchedule) < 50) {
        this.api.setStatus(`High-Level Schedule requires at least 50 words (currently ${countWords(this.highLevelSchedule)} words).`);
        return false;
      }
    }
    if (step === 4 && countWords(this.planningMilestones) < 50) {
      this.api.setStatus(`Planning Milestones require at least 50 words (currently ${countWords(this.planningMilestones)} words).`);
      return false;
    }
    if (step === 5 && (!this.items.length || this.items.some(i => !i.description.trim() || !i.amount || i.amount <= 0))) {
      this.api.setStatus('Add at least one valid budget line item with description and positive amount.');
      return false;
    }
    if (step === 6 && countWords(this.risksAndMitigation) < 50) {
      this.api.setStatus(`Operational Risks & Mitigation require at least 50 words (currently ${countWords(this.risksAndMitigation)} words).`);
      return false;
    }
    return true;
  }

  jumpToStep(target: number): void {
    if (target < this.currentStep() || this.validateStep(this.currentStep())) {
      this.currentStep.set(target);
    }
  }

  nextStep(): void {
    if (this.validateStep(this.currentStep())) {
      this.currentStep.set(this.currentStep() + 1);
    }
  }

  prevStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  async submitProposal(): Promise<void> {
    if (!this.validateStep(6)) return;
    if (!this.consentChecked) {
      this.api.setStatus('Please confirm the Club Executive verification checkbox before submitting.');
      return;
    }
    try {
      await this.api.submitProposal({
        clubId: this.clubId,
        title: this.title,
        decisionRequested: this.decisionRequested,
        approvalDeadline: this.approvalDeadline || null,
        purpose: this.purpose,
        description: this.purpose,
        targetAudience: this.targetAudience,
        expectedAttendees: Number(this.expectedAttendees) || 50,
        successGoals: this.successGoals,
        eventFormat: this.eventFormat,
        eventTheme: this.eventTheme,
        eventDate: this.eventDate,
        eventTime: this.eventTime,
        venue: this.venue,
        highLevelSchedule: this.highLevelSchedule,
        keyDeliverables: this.keyDeliverables,
        teamResponsibilities: this.teamResponsibilities,
        planningMilestones: this.planningMilestones,
        contingencyBuffer: Number(this.contingencyBuffer) || 0,
        expectedSponsorship: Number(this.expectedSponsorship) || 0,
        items: this.items,
        risksAndMitigation: this.risksAndMitigation
      });
      this.api.setStatus('Official Event Grant Proposal submitted successfully.', true);
      this.submitted.emit();
    } catch (err) {
      this.api.setStatus(this.api.extractError(err));
    }
  }
}
