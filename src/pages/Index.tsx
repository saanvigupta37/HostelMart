import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ItemCard from "@/components/ItemCard";
import { ArrowRight, ShoppingBag, Users, Shield } from "lucide-react";
import { Session } from "@supabase/supabase-js";
import bannerImage from "@/assets/hostelmart-banner.png";

const Index = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [featuredItems, setFeaturedItems] = useState<any[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        navigate("/browse");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        navigate("/browse");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const fetchFeaturedItems = async () => {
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
        .eq("status", "available")
        .order("created_at", { ascending: false })
        .limit(3);

      if (!error && data) {
        setFeaturedItems(data);
      }
    };

    fetchFeaturedItems();
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Full Page Background Image */}
      <div className="fixed inset-0 z-0">
        <img 
          src={bannerImage} 
          alt="HostelMart Community" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      {/* Scrollable Content */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar user={session?.user} />
        <main className="flex-1">
          {/* Hero Section */}
          <section className="relative overflow-hidden py-20 md:py-32">
            <div className="container mx-auto px-4">
              <div className="mx-auto max-w-3xl text-center">
                <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl text-white">
                  Buy & Sell Easily in{" "}
                  <span className="text-primary">Your Hostel</span>
                </h1>
                <p className="mb-8 text-lg md:text-xl text-gray-200">
                  The trusted marketplace for hostel students. List your items,
                  browse what others are selling, and connect with your campus
                  community.
                </p>
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                  <Button size="lg" asChild>
                    <Link to="/auth" className="gap-2">
                      Get Started <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link to="/auth">Browse Items</Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>

        {/* Features Section */}
        <section className="py-16 md:py-24 bg-background/90">
          <div className="container mx-auto px-4">
            <h2 className="mb-12 text-center text-3xl font-bold">
              Why Choose HostelMart?
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <ShoppingBag className="h-8 w-8 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Easy Listing</h3>
                <p className="text-muted-foreground">
                  List your items in seconds with photos and descriptions
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Campus Community
                </h3>
                <p className="text-muted-foreground">
                  Buy and sell within your trusted hostel network
                </p>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">Safe & Secure</h3>
                <p className="text-muted-foreground">
                  Know exactly who you're dealing with - hostel and room info
                  included
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Items */}
        {featuredItems.length > 0 && (
          <section className="bg-background/90 py-16 md:py-24">
            <div className="container mx-auto px-4">
              <h2 className="mb-12 text-center text-3xl font-bold">
                Featured Items
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredItems.map((item) => (
                  <ItemCard
                    key={item.id}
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
                ))}
              </div>
              <div className="mt-8 text-center">
                <Button asChild>
                  <Link to="/auth">Sign up to view all items</Link>
                </Button>
              </div>
            </div>
          </section>
        )}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Index;
