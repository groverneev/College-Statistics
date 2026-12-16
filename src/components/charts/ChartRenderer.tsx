"use client";

import type { ReactElement } from "react";
import {
  ResponsiveContainer,
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const charts = {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
};

export type ChartContent = (components: typeof charts) => ReactElement;

export default function ChartRenderer({ children }: { children: ChartContent }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      {children(charts)}
    </ResponsiveContainer>
  );
}
