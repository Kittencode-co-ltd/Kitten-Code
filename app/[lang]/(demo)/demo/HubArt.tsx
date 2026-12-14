// The little picture on each demo card in the /demo hub, by demo address. Pure decoration (aria-hidden);
// the card's text comes from app/_site/data/demos.ts and the language files.
import type { ReactNode } from 'react';

export const HUB_ART: Record<string, ReactNode> = {
  'qr-ordering': (
    <div className="demo-art demo-art-qr" aria-hidden="true">
      <div className="da-phone">
        <span className="da-notch"></span>
        <span className="da-row"></span>
        <span className="da-row"></span>
        <span className="da-row s"></span>
        <span className="da-cta"></span>
      </div>
      <div className="da-screen">
        <span className="da-tk"></span>
        <span className="da-tk"></span>
        <span className="da-tk fly"></span>
      </div>
    </div>
  ),
  'ticketing': (
    <div className="demo-art demo-art-seats" aria-hidden="true">
      <div className="da-stage"></div>
      <div className="da-seats"></div>
    </div>
  ),
  'event-agency': (
    <div className="demo-art demo-art-gantt" aria-hidden="true">
      <span style={{ "--x": "4%", "--w": "38%" }}></span>
      <span style={{ "--x": "30%", "--w": "30%" }}></span>
      <span style={{ "--x": "52%", "--w": "40%" }}></span>
      <span style={{ "--x": "16%", "--w": "26%" }}></span>
    </div>
  ),
  'factory': (
    <div className="demo-art demo-art-flow" aria-hidden="true">
      <span className="n"><i className="bi bi-person-badge"></i></span>
      <span className="l"></span>
      <span className="n"><i className="bi bi-gear-wide-connected"></i></span>
      <span className="l"></span>
      <span className="n"><i className="bi bi-box-seam"></i></span>
      <span className="l"></span>
      <span className="n"><i className="bi bi-cart3"></i></span>
    </div>
  ),
  'e-tax': (
    <div className="demo-art demo-art-bill" aria-hidden="true">
      <div className="da-paper">
        <span></span>
        <span></span>
        <span className="s"></span>
        <span className="q"></span>
      </div>
    </div>
  ),
  'ai-agent': (
    <div className="demo-art demo-art-chat" aria-hidden="true">
      <span className="in"></span>
      <span className="out"></span>
      <span className="in s"></span>
      <span className="typing"><i></i><i></i><i></i></span>
    </div>
  ),
  'clinic-booking': (
    <div className="demo-art demo-art-cal" aria-hidden="true"><div className="da-cal"></div></div>
  ),
  'sales-dashboard': (
    <div className="demo-art demo-art-bars" aria-hidden="true">
      <span style={{ "--h": "40%" }}></span>
      <span style={{ "--h": "62%" }}></span>
      <span style={{ "--h": "48%" }}></span>
      <span style={{ "--h": "78%" }}></span>
      <span style={{ "--h": "66%" }}></span>
      <span style={{ "--h": "92%" }}></span>
    </div>
  ),
  'project-estimator': (
    <div className="demo-art demo-art-est" aria-hidden="true">
      <div className="da-est">
        <span className="c on"></span>
        <span className="c"></span>
        <span className="c on"></span>
        <span className="c on"></span>
        <b><i></i></b>
      </div>
    </div>
  ),
  'repair-tracking': (
    <div className="demo-art demo-art-rp" aria-hidden="true">
      <div className="da-rp">
        <span className="on" style={{ "--w": "70%" }}></span>
        <span className="on" style={{ "--w": "52%" }}></span>
        <span style={{ "--w": "64%" }}></span>
        <span style={{ "--w": "40%" }}></span>
      </div>
    </div>
  ),
  'workshop-certificate': (
    <div className="demo-art demo-art-ws" aria-hidden="true">
      <div className="da-ws">
        <span></span>
        <span className="l"></span>
        <span></span>
        <i></i>
      </div>
    </div>
  ),
  'iot-dashboard': (
    <div className="demo-art demo-art-it" aria-hidden="true">
      <div className="da-it">
        <svg viewBox="0 0 190 90">
          <path d="M0 50 L20 46 L40 52 L60 44 L80 48 L100 42 L120 46 L140 30 L160 16 L180 10"></path>
          <circle cx="180" cy="10" r="4"></circle>
        </svg>
      </div>
    </div>
  ),
  'dorm-management': (
    <div className="demo-art demo-art-dr" aria-hidden="true">
      <div className="da-dr">
        <span className="on"></span>
        <span></span>
        <span className="on"></span>
        <span className="on"></span>
        <span></span>
        <span className="on"></span>
        <span className="on"></span>
        <span className="on"></span>
        <span></span>
      </div>
    </div>
  ),
  'pc-builder': (
    <div className="demo-art demo-art-pc" aria-hidden="true">
      <div className="da-pc">
        <span></span>
        <span className="g"></span>
        <span></span>
        <i></i>
      </div>
    </div>
  ),
  'video-review': (
    <div className="demo-art demo-art-vr" aria-hidden="true"><div className="da-vr"><span></span><b></b></div></div>
  ),
  'delivery-tracking': (
    <div className="demo-art demo-art-dl" aria-hidden="true">
      <div className="da-dl">
        <svg viewBox="0 0 190 110">
          <path className="s" d="M0 80H190M0 34H190M50 0V110M140 0V110"></path>
          <polyline className="r" points="50,80 50,34 140,34"></polyline>
          <circle className="m" cx="50" cy="80" r="7"></circle>
        </svg>
      </div>
    </div>
  ),
  'warehouse-wms': (
    <div className="demo-art demo-art-wm" aria-hidden="true">
      <div className="da-wm">
        <span></span>
        <span className="h"></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span className="h"></span>
        <span></span>
        <b></b>
      </div>
    </div>
  ),
  'fitness-membership': (
    <div className="demo-art demo-art-ft" aria-hidden="true">
      <div className="da-ft">
        <span><i style={{ "--w": "62%" }}></i></span>
        <span className="f"><i style={{ "--w": "100%" }}></i></span>
        <span><i style={{ "--w": "48%" }}></i></span>
        <span><i style={{ "--w": "70%" }}></i></span>
      </div>
    </div>
  ),
  'online-course': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#4b2a86", "--w": "66%" }}>
        <i className="bi bi-play-btn"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'requirements-workflow': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#12505a", "--w": "55%" }}>
        <i className="bi bi-diagram-3"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'online-shop': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#0f5d3f", "--w": "70%" }}>
        <i className="bi bi-cart3"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'hr-payroll': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#283e8a", "--w": "60%" }}>
        <i className="bi bi-fingerprint"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'hotel-booking': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#6b3f1d", "--w": "75%" }}>
        <i className="bi bi-key"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'school-system': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#1d5f8a", "--w": "80%" }}>
        <i className="bi bi-backpack2"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
  'crm-pipeline': (
    <div className="demo-art demo-art-nx" aria-hidden="true">
      <div className="da-nx" style={{ "--c": "#5a1f4e", "--w": "35%" }}>
        <i className="bi bi-kanban"></i>
        <span></span>
        <span></span>
        <em></em>
      </div>
    </div>
  ),
};
