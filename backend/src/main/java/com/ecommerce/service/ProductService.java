package com.ecommerce.service;

import com.ecommerce.entity.Product;
import com.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;


@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productrepository){
        this.productRepository = productrepository;
    }

    public List<Product> getAllProducts(){
        return productRepository.findAll();
    }

    public Product addProduct(Product product){
        return productRepository.save(product);
    }
    public Product getProductById(Long id){
        return productRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with id:"  + id
                )
        );
    }
    public Product updateProduct(Long id, Product updateProduct){

         Product existingProduct = productRepository.findById(id)
                 .orElseThrow(() ->
                         new ResponseStatusException(
                                 HttpStatus.NOT_FOUND,
                                 "Product not found with id:" + id
                         )
                 );
         existingProduct.setName(updateProduct.getName());
         existingProduct.setPrice(updateProduct.getPrice());
         existingProduct.setQuantity(updateProduct.getQuantity());
         existingProduct.setDescription(updateProduct.getDescription());

         return productRepository.save(existingProduct);
    }

    public void deleteProduct(Long id){
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found with id: "+ id
                        )
                );
        productRepository.delete(existingProduct);
    }
    public List<Product> searchProductsByName(String name){
        return productRepository.findByNameContainingIgnoreCase(name);
    }
    public List<Product> getProductByPriceRange(double min, double max){
        return productRepository.findByPriceBetween(min, max);
    }

    public Page<Product> getAllProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }

    public Page<Product> browseProducts(
            String name,
            Double minPrice,
            Double maxPrice,
            Pageable pageable) {

        String searchName =
                (name == null || name.isBlank())
                        ? null
                        : name.trim();

        return productRepository.browseProducts(
                searchName,
                minPrice,
                maxPrice,
                pageable
        );
    }


    public Product updateStock(Long id, Integer quantity) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Product not found with id: " + id));

        product.setQuantity(quantity);

        return productRepository.save(product);
    }


}
