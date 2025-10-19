import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { ShoppingBag, User, Mail, Phone } from "lucide-react";

const Notifications = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
      fetchRequests();
    }
  }, [session]);

  const fetchRequests = async () => {
    if (!session?.user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("requests")
      .select(
        `
        *,
        item:items (
          name,
          price,
          image_url
        ),
        buyer:buyer_id (
          name,
          email,
          hostel,
          room_number,
          contact_number
        )
      `
      )
      .eq("seller_id", session.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load requests.",
      });
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  };

  const updateRequestStatus = async (requestId: string, status: string) => {
    const { error } = await supabase
      .from("requests")
      .update({ status })
      .eq("id", requestId);

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update request.",
      });
    } else {
      toast({
        title: "Request updated",
        description: `Request has been ${status}.`,
      });
      fetchRequests();
    }
  };

  if (!session) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={session.user} />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground">
              View requests from buyers interested in your items
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="text-muted-foreground">Loading requests...</div>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No requests yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <Card key={request.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        {request.item?.image_url ? (
                          <img
                            src={request.item.image_url}
                            alt={request.item.name}
                            className="h-16 w-16 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                            <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                          </div>
                        )}
                        <div>
                          <CardTitle className="text-lg">
                            {request.item?.name}
                          </CardTitle>
                          <CardDescription>
                            ₹{request.item?.price}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge
                        variant={
                          request.status === "pending"
                            ? "default"
                            : request.status === "accepted"
                            ? "outline"
                            : "secondary"
                        }
                      >
                        {request.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-2">
                        <User className="mt-1 h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{request.buyer?.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {request.buyer?.hostel} - Room{" "}
                            {request.buyer?.room_number}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail className="mt-1 h-4 w-4 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          {request.buyer?.email}
                        </p>
                      </div>
                      {request.buyer?.contact_number && (
                        <div className="flex items-start gap-2">
                          <Phone className="mt-1 h-4 w-4 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            {request.buyer?.contact_number}
                          </p>
                        </div>
                      )}
                      {request.message && (
                        <div className="rounded-lg bg-muted p-3">
                          <p className="text-sm">{request.message}</p>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(request.created_at), {
                          addSuffix: true,
                        })}
                      </p>
                      {request.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              updateRequestStatus(request.id, "accepted")
                            }
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateRequestStatus(request.id, "rejected")
                            }
                          >
                            Decline
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Notifications;
