import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ItemCard from "@/components/ItemCard";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const MyListings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (session) {
      fetchMyItems();
    }
  }, [session]);

  const fetchMyItems = async () => {
    if (!session?.user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("items")
      .select(
        `
        *,
        profiles:seller_id (
          hostel,
          room_number
        )
      `
      )
      .eq("seller_id", session.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load your items.",
      });
    } else {
      setItems(data || []);
    }
    setLoading(false);
  };

  const handleDeleteItem = async () => {
    if (!deleteItemId) return;

    const { error } = await supabase
      .from("items")
      .delete()
      .eq("id", deleteItemId);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete item.",
      });
    } else {
      toast({
        title: "Item deleted",
        description: "Your item has been removed.",
      });
      setItems(items.filter((item) => item.id !== deleteItemId));
    }
    setDeleteItemId(null);
  };

  if (!session) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={session.user} />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-3xl font-bold">My Listings</h1>
              <p className="text-muted-foreground">
                Manage your items for sale
              </p>
            </div>
            <Button asChild>
              <a href="/add-item" className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Add Item
              </a>
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="text-muted-foreground">Loading items...</div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="mb-4 text-muted-foreground">
                You haven't listed any items yet
              </p>
              <Button asChild>
                <a href="/add-item" className="gap-2">
                  <PlusCircle className="h-4 w-4" />
                  Add Your First Item
                </a>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <div key={item.id} className="relative">
                  <ItemCard
                    id={item.id}
                    name={item.name}
                    price={item.price}
                    imageUrl={item.image_url}
                    category={item.category}
                    hostel={item.profiles?.hostel || "N/A"}
                    roomNumber={item.profiles?.room_number || "N/A"}
                    status={item.status}
                    showActions={false}
                  />
                  <div className="mt-2 flex gap-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteItemId(item.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />

      <AlertDialog
        open={deleteItemId !== null}
        onOpenChange={() => setDeleteItemId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteItem}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyListings;
