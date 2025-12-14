import React from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    ArcElement,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

interface GraphDisplayProps {
    type: string;
    data: any;
    title: string;
}

export default function GraphDisplay({ type, data }: GraphDisplayProps) {
    switch (type) {
        case 'bar':
            return <Bar data={data} />;
        case 'line':
            return <Line data={data} />;
        case 'pie':
            return <Pie data={data} />;
        default:
            return <p>Unknown graph type</p>;
    }
}
