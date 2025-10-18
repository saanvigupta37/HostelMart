import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { MapPin, Tag } from "lucide-react";

interface ItemCardProps {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  category: string;
  hostel: string;
  roomNumber: string;
  status?: string;
  onRequest?: (id: string) => void;
  showActions?: boolean;
}

const ItemCard = ({
  id,
  name,
  price,
  imageUrl,
  category,
  hostel,
  roomNumber,
  status = "available",
  onRequest,
  showActions = true,
}: ItemCardProps) => {
  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Tag className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <Badge className="absolute right-2 top-2" variant="secondary">
            {category}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-1">{name}</h3>
          <p className="text-2xl font-bold text-primary">₹{price}</p>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>
              {hostel} - Room {roomNumber}
            </span>
          </div>
        </div>
      </CardContent>
      {showActions && status === "available" && onRequest && (
        <CardFooter className="p-4 pt-0">
          <Button
            onClick={() => onRequest(id)}
            className="w-full"
          >
            Request to Buy
          </Button>
        </CardFooter>
      )}
      {status !== "available" && (
        <CardFooter className="p-4 pt-0">
          <Badge variant="outline" className="w-full justify-center">
            {status === "sold" ? "Sold" : "Reserved"}
          </Badge>
        </CardFooter>
      )}
    </Card>
  );
};

export default ItemCard;
