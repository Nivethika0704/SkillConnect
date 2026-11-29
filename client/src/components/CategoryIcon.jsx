import React from 'react';
import {
    Droplets,
    Zap,
    Hammer,
    Wind,
    Paintbrush,
    Sparkles,
    Scissors,
    Laptop,
    Sprout,
    Wrench,
} from 'lucide-react';

const ICON_MAP = {
    Droplets,
    Zap,
    Hammer,
    Wind,
    Paintbrush,
    Sparkles,
    Scissors,
    Laptop,
    Sprout,
    Wrench,
};

export default function CategoryIcon({ name, className = 'w-6 h-6' }) {
    const IconComponent = ICON_MAP[name] || Wrench;
    return <IconComponent className={className} />;
}

