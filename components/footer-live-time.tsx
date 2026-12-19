"use client";

import { useEffect, useState } from "react";

export function FooterLiveTime() {
  const [timeStr, setTimeStr] = useState<string>("UTC+5:30");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const update = () => {
      setTimeStr(`${formatter.format(new Date())} IST`);
    };

    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span>{timeStr}</span>;
}
