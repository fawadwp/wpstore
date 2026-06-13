# Security Spec

## Data Invariants
- `users`: Users can read their own data. Creating is allowed (for signup limit roles). Admins can read all. Sellers can be read by anyone (public profiles).
- `products`: Publicly readable. Can only be created/updated/deleted by the seller (whose `sellerId` matches) or an admin.
- `orders`: Can be read by the buyer (customer), the seller of the product, and admins. Can be created by customers.
- `reviews`: Publicly readable. Can only be created by the buyer who ordered the product. Can only be updated/deleted by the buyer or admin.

## The Dirty Dozen Payloads
1. User creating profile with `role` set to 'admin'. (Should fail, self-assigned roles prevented).
2. User updating another user's profile. (Should fail, not owner).
3. Product creation where `sellerId` differs from Auth UID. (Should fail).
4. Product update by non-owner. (Should fail).
5. Product update of `revenue` by seller (Should fail, maybe `revenue` is system managed or only updated atomically or we allow it but carefully). Wait, sales/revenue should ideally be incremented securely, but for MVP we might let seller update it or handle it in a transaction. Let's make it so seller can only update specific fields (title, desc, price).
6. Order creation by unauthenticated user. (Should fail).
7. Order read by random user. (Should fail, not buyer or seller).
8. Order status modified by buyer. (Should fail, buyer can't change it to Refunded).
9. Order status modified by seller. (Can update to Refunded).
10. Review without matching order. (Would need cross-collection `exists()`, tricky but doable, or at least buyerId must match auth).
11. Large payload in Review comment. (Size enforced).
12. Random field injected in Products. (hasOnly blocks it).

We will write `firestore.rules`.
