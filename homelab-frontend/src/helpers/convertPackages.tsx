export type PackageInput = {
    _id: string;
    name: string;
    imgURL: string;
    discountPercentage: number;
    services: { price: number }[];
    hospital: {
        _id: string;
        code: string;
        name: string;
        imgURL: string;
    };
};

type ConvertedPackage = {
    _id: string;
    name: string;
    price: number;
    originalPrice: number;
    image: string;
    tests: any[];
    hospital: {
        _id: string;
        code: string;
        name: string;
        imgURL: string;
    };
};

export function convertPackages(packages: PackageInput[] | any = []): ConvertedPackage[] {
    return packages.map((item: any) => {
        const totalPrice = item?.services.reduce((sum: any, service: any) => sum + service.price, 0);
        const price = Math.round(totalPrice * (1 - item?.discountPercentage / 100));
        const originalPrice = totalPrice;

        return {
            _id: item?._id,
            name: item?.name,
            slug: item?.slug,
            description: item?.description,
            price,
            originalPrice,
            image: `${process.env.NEXT_PUBLIC_API_URL}/uploads/${item?.imgURL}`,
            tests: item?.services,
            hospital: {
                _id: item?.hospital._id,
                code: item?.hospital.code,
                name: item?.hospital.name,
                imgURL: `${process.env.NEXT_PUBLIC_API_URL}/uploads/${item?.hospital.imgURL}`,
            },
        };
    });
}
