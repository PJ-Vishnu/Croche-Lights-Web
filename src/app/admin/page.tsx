import { getMostViewedProducts } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowUpRight } from 'lucide-react';

export default function AdminPage() {
    const mostViewedProducts = getMostViewedProducts(5);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
            <div className="grid gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Most Viewed Products</CardTitle>
                        <CardDescription>
                            The top 5 most viewed products on your store.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Views</TableHead>
                                    <TableHead className="w-[80px]">
                                        <span className="sr-only">View</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mostViewedProducts.map((product) => (
                                    <TableRow key={product.id}>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell className="text-right">{product.views?.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <Button asChild variant="ghost" size="icon">
                                                <Link href={`/products/${product.slug}`} target="_blank">
                                                    <ArrowUpRight className="h-4 w-4" />
                                                    <span className="sr-only">View product</span>
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
