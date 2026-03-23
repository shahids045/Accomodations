import Link from 'next/link';
import { Star, MapPin } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/card';
import Badge from '@/components/ui/badge';

interface PropertyCardProps {
  id: string;
  name: string;
  description: string;
  city: string;
  country: string;
  rating: number;
  image?: string;
  price?: number;
}

export default function PropertyCard({
  id,
  name,
  description,
  city,
  country,
  rating,
  image,
  price,
}: PropertyCardProps) {
  return (
    <Link href={`/properties/${id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <div className="relative w-full h-48 bg-gray-300 rounded-t-lg overflow-hidden">
          {image ? (
            <img src={image} alt={name} className="w-full h-full object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No Image Available
            </div>
          )}
          {rating > 0 && (
            <div className="absolute top-3 right-3">
              <Badge variant="primary" className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-current" />
                {rating.toFixed(1)}
              </Badge>
            </div>
          )}
        </div>

        <CardBody>
          <h3 className="font-bold text-lg mb-2 line-clamp-1">{name}</h3>

          <div className="flex items-center gap-1 text-gray-600 mb-3">
            <MapPin className="w-4 h-4" />
            <p className="text-sm line-clamp-1">
              {city}, {country}
            </p>
          </div>

          <p className="text-gray-600 text-sm line-clamp-2 mb-4">{description}</p>

          {price && (
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-blue-600">${price}</span>
              <span className="text-gray-600 text-sm">per night</span>
            </div>
          )}
        </CardBody>
      </Card>
    </Link>
  );
}
