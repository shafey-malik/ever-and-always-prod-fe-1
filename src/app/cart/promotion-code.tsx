import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Tag} from 'lucide-react';
import {applyPromotionCode, removePromotionCode} from './actions';

type ActiveOrder = {
    id: string;
    couponCodes?: string[] | null;
};

export async function PromotionCode({activeOrder}: { activeOrder: ActiveOrder }) {
    return (
        <Card className="mt-4 rounded-2xl border-[hsl(var(--border))] shadow-none gap-3 py-5">
            <CardHeader className="px-6">
                <CardTitle className="flex items-center gap-2 font-luxury-sans text-[11px] tracking-[0.2em] uppercase font-normal text-[hsl(var(--foreground)/0.85)]">
                    <Tag className="h-3.5 w-3.5 text-[hsl(var(--secondary-rich))]"/>
                    Promotion code
                </CardTitle>
                <CardDescription className="sr-only">
                    Enter your discount code below
                </CardDescription>
            </CardHeader>
            <CardContent className="px-6">
                {activeOrder.couponCodes && activeOrder.couponCodes.length > 0 ? (
                    <div className="space-y-2">
                        {activeOrder.couponCodes.map((code) => (
                            <div key={code}
                                 className="flex items-center justify-between p-3 border rounded-md bg-green-50 dark:bg-green-950/20">
                                <div className="flex items-center gap-2">
                                    <Tag className="h-4 w-4 text-green-600"/>
                                    <span className="font-medium text-sm">{code}</span>
                                </div>
                                <form action={removePromotionCode}>
                                    <input type="hidden" name="code" value={code}/>
                                    <Button
                                        type="submit"
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                    >
                                        Remove
                                    </Button>
                                </form>
                            </div>
                        ))}
                    </div>
                ) : (
                    <form action={applyPromotionCode} className="flex gap-2">
                        <Input
                            type="text"
                            name="code"
                            placeholder="Enter code"
                            aria-label="Promotion code"
                            className="flex-1 h-11 rounded-sm uppercase tracking-[0.1em] placeholder:normal-case placeholder:tracking-normal"
                            required
                        />
                        <Button
                            type="submit"
                            className="h-11 px-5 rounded-sm bg-[hsl(var(--primary))] text-[hsl(var(--secondary))] font-luxury-sans text-[11px] tracking-[0.2em] uppercase hover:bg-[hsl(var(--primary))] hover:brightness-125"
                        >
                            Apply
                        </Button>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
