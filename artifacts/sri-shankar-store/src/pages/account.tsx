export default function Account() {
  return (
    <section className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto rounded-2xl border bg-background p-6 shadow-sm">
        <h1 className="text-3xl font-bold mb-2">My Account</h1>
        <p className="text-muted-foreground mb-6">
          View your profile, orders, wishlist, and saved details here.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border p-4">
            <h2 className="text-lg font-semibold mb-2">Profile</h2>
            <p className="text-sm text-muted-foreground">
              Name, phone number, email, and address details will appear here.
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <h2 className="text-lg font-semibold mb-2">Orders</h2>
            <p className="text-sm text-muted-foreground">
              Track your recent purchases and delivery updates.
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <h2 className="text-lg font-semibold mb-2">Wishlist</h2>
            <p className="text-sm text-muted-foreground">
              Review saved products and move them to cart.
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <h2 className="text-lg font-semibold mb-2">Security</h2>
            <p className="text-sm text-muted-foreground">
              Change password or PIN with OTP verification.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

