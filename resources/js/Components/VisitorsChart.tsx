import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    TooltipContentProps,
    XAxis,
    YAxis,
} from 'recharts';

export interface VisitorDay {
    date: string;
    label: string;
    visitors: number;
    views: number;
}

const INK = '#57534E';
const GRID = '#E7E4DF';
const BAR = 'rgb(var(--primary-700))';

function ChartTooltip({ active, payload }: TooltipContentProps) {
    const day = payload?.[0]?.payload as VisitorDay | undefined;

    if (!active || !day) {
        return null;
    }

    return (
        <div className="card px-3 py-2 text-sm ring-1 ring-neutral-200">
            <p className="font-medium">{day.label}</p>
            <p className="tabular-nums">
                {day.visitors} {day.visitors === 1 ? 'visitor' : 'visitors'}
            </p>
            <p className="tabular-nums text-neutral-600">
                {day.views} {day.views === 1 ? 'page' : 'pages'} opened
            </p>
        </div>
    );
}

/** Visitors each day, one bar per day. */
export default function VisitorsChart({ data }: { data: VisitorDay[] }) {
    return (
        <>
            <div
                role="img"
                aria-label={`Visitors each day over the last ${data.length} days`}
            >
                <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                        data={data}
                        margin={{ top: 8, right: 12, bottom: 0, left: -20 }}
                        barCategoryGap={2}
                    >
                        <CartesianGrid vertical={false} stroke={GRID} />
                        <XAxis
                            dataKey="label"
                            tick={{ fill: INK, fontSize: 12 }}
                            tickLine={false}
                            axisLine={{ stroke: GRID }}
                            minTickGap={24}
                        />
                        <YAxis
                            allowDecimals={false}
                            tick={{ fill: INK, fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            content={ChartTooltip}
                            cursor={{ fill: GRID, opacity: 0.6 }}
                        />
                        <Bar
                            dataKey="visitors"
                            fill={BAR}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={28}
                            isAnimationActive={false}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-neutral-600">
                    View as table
                </summary>
                <table className="mt-2 w-full text-left">
                    <thead>
                        <tr className="text-neutral-600">
                            <th scope="col" className="py-1 font-medium">
                                Day
                            </th>
                            <th scope="col" className="py-1 text-right font-medium">
                                Visitors
                            </th>
                            <th scope="col" className="py-1 text-right font-medium">
                                Pages opened
                            </th>
                        </tr>
                    </thead>
                    <tbody className="tabular-nums">
                        {[...data].reverse().map((day) => (
                            <tr
                                key={day.date}
                                className="border-t border-neutral-200"
                            >
                                <td className="py-1">{day.label}</td>
                                <td className="py-1 text-right">
                                    {day.visitors}
                                </td>
                                <td className="py-1 text-right">{day.views}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </>
    );
}
